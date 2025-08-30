import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import {
  CreateOrderDto,
  CreateOrderItemDto,
  UpdateOrderStatusDto,
} from './dtos/order.dto';
import { CartService } from '../cart/cart.service';
import { ProductService } from '../product/product.service';
import { AddressService } from '../address/address.service';
import { OrderStatus } from './enum/order.enum';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private orderItemRepo: Repository<OrderItem>,
    private cartService: CartService,
    private productService: ProductService,
    private addressService: AddressService,
  ) {}

  async placeOrder(userId: string, dto: CreateOrderDto): Promise<Order> {
    // Get items either from dto.items (direct checkout) or from cart
    let items: Array<{ productId: string; quantity: number }> = [];
    if (dto.items && dto.items.length > 0) {
      items = dto.items.map((i: CreateOrderItemDto) => ({
        productId: i.productId,
        quantity: i.quantity,
      }));
    } else {
      const cart = await this.cartService.getCart(userId);
      if (!cart.items || cart.items.length === 0) {
        throw new BadRequestException('Cart is empty');
      }
      items = cart.items.map((ci) => ({
        productId: ci.productId,
        quantity: ci.quantity,
      }));
    }

    // Build order items and validate stock
    const orderItems: OrderItem[] = [];
    let subtotal = 0;
    for (const item of items) {
      const product = await this.productService.findOne(item.productId);
      if (product.stockQuantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for product ${product.name}`,
        );
      }

      const price = product.discountedPrice || product.price;
      const total = price * item.quantity;
      subtotal += total;

      // Capture historical product data at time of purchase
      const orderItem = this.orderItemRepo.create({
        productId: item.productId,
        quantity: item.quantity,
        price,
        total,
        // Historical product snapshot
        productName: product.name,
        productDescription: product.description,
        productImage: product.thumbnailUrl || product.imageUrls?.[0],
        productImages: product.imageUrls,
        productUnit: product.unit,
        productSku: product.sku,
        categoryId: product.categoryId,
        categoryName: product.category?.name,
        originalPrice: product.price,
        discountPercentage: product.discountPercentage,
      });
      orderItems.push(orderItem);
    }

    // Optional shipping address validation and snapshot
    let shippingAddressSnapshot: any = null;
    if (dto.shippingAddressId) {
      const address = await this.addressService.getAddressById(
        dto.shippingAddressId,
      );
      shippingAddressSnapshot = {
        province: address.province,
        district: address.district,
        city: address.city,
        street: address.street,
        postalCode: address.postalCode,
        addressCategory: address.addressCategory,
      };
    }

    // For now, flat shipping fee = 0 and discount = 0
    const shippingFee = 0;
    const discount = 0;
    const total = subtotal + shippingFee - discount;

    // Create order
    const orderNumber = await this.generateOrderNumber();
    const order = this.orderRepo.create({
      userId,
      shippingAddressId: dto.shippingAddressId,
      shippingAddressSnapshot,
      items: orderItems,
      subtotal,
      shippingFee,
      discount,
      total,
      isPaid: false,
      status: OrderStatus.PENDING,
      paymentMethod: dto.paymentMethod,
      orderNumber,
      notes: dto.notes,
    });
    const saved = await this.orderRepo.save(order);

    // Deduct stock after order placement
    for (const oi of saved.items) {
      await this.productService.updateStock(oi.productId, -oi.quantity);
    }

    // Clear cart if order came from cart
    if (!dto.items || dto.items.length === 0) {
      await this.cartService.clearCart(userId);
    }

    return this.findOne(saved.id, userId);
  }

  async myOrders(
    userId: string,
    page: number = 1,
    limit: number = 10,
    status?: OrderStatus,
  ): Promise<{ orders: Order[]; total: number; totalPages: number }> {
    const queryBuilder = this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .where('order.userId = :userId', { userId });

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    const total = await queryBuilder.getCount();
    const orders = await queryBuilder
      .orderBy('order.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      orders,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, userId?: string): Promise<Order> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: ['user', 'shippingAddress', 'items'],
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (userId && order.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to view this order',
      );
    }
    return order;
  }

  async getAllOrdersAdmin(
    page: number = 1,
    limit: number = 20,
    status?: OrderStatus,
    userId?: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<{ orders: Order[]; total: number; totalPages: number }> {
    const queryBuilder = this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.shippingAddress', 'shippingAddress');

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (userId) {
      queryBuilder.andWhere('order.userId = :userId', { userId });
    }

    if (startDate) {
      queryBuilder.andWhere('order.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('order.createdAt <= :endDate', { endDate });
    }

    const total = await queryBuilder.getCount();
    const orders = await queryBuilder
      .orderBy('order.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      orders,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateStatusAdmin(
    id: string,
    dto: UpdateOrderStatusDto,
  ): Promise<Order> {
    const order = await this.orderRepo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    const previousStatus = order.status;
    order.status = dto.status;

    // Update timestamps based on status
    const now = new Date();
    switch (dto.status) {
      case OrderStatus.CONFIRMED:
        if (!order.confirmedAt) order.confirmedAt = now;
        break;
      case OrderStatus.SHIPPED:
        if (!order.confirmedAt) order.confirmedAt = now;
        if (!order.shippedAt) order.shippedAt = now;
        break;
      case OrderStatus.DELIVERED:
        if (!order.confirmedAt) order.confirmedAt = now;
        if (!order.shippedAt) order.shippedAt = now;
        if (!order.deliveredAt) order.deliveredAt = now;
        order.isPaid = true;
        order.paidAt = now;
        break;
      case OrderStatus.CANCELLED:
        if (!order.cancelledAt) order.cancelledAt = now;
        if (dto.reason) order.cancelReason = dto.reason;
        // Restore stock for cancelled orders
        await this.restoreStockForOrder(order);
        break;
    }

    return this.orderRepo.save(order);
  }

  // Private helper methods
  private async generateOrderNumber(): Promise<string> {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    return `ORD-${timestamp}-${random}`;
  }

  private async restoreStockForOrder(order: Order): Promise<void> {
    for (const item of order.items) {
      await this.productService.updateStock(item.productId, item.quantity);
    }
  }
}
