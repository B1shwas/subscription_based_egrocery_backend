import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { AddToCartDto, UpdateCartItemDto } from './dtos';
import { ProductService } from '../product/product.service';
import { User } from '../user/entities/user.entity';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    private productService: ProductService,
  ) {}

  // for creating or getting user's cart
  async getOrCreateCart(userId: string): Promise<Cart> {
    let cart = await this.cartRepository.findOne({
      where: { userId: userId, isCheckedOut: false },
      relations: ['items', 'items.product'],
    });

    if (!cart) {
      cart = this.cartRepository.create({
        userId: userId,
        totalAmount: 0,
        items: [],
      });
      await this.cartRepository.save(cart);
    }

    return cart;
  }

  // get user cart
  async getCart(userId: string): Promise<Cart> {
    const cart = await this.cartRepository.findOne({
      where: { userId, isCheckedOut: false },
      relations: ['items', 'items.product'],
    });

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    return cart;
  }

  // adding item to cart
  async addToCart(user: string, addToCartDto: AddToCartDto): Promise<Cart> {
    const { productId, quantity } = addToCartDto;

    // it checks if the product exists
    const product = await this.productService.findOne(productId);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // checking the stock
    if (product.stockQuantity < quantity) {
      throw new BadRequestException('Not enough stock available');
    }

    // get or create cart
    const cart = await this.getOrCreateCart(user);

    // check if the item is already in the cart
    let cartItem = cart.items?.find((item) => item.productId === productId);

    if (cartItem) {
      // if there is item , we don't need to add the another time but update that item
      cartItem.quantity += quantity;
      cartItem.totalPrice = cartItem.price * cartItem.quantity;
      await this.cartItemRepository.save(cartItem);
    } else {
      // if not, create a new one
      cartItem = this.cartItemRepository.create({
        cartId: cart.id,
        productId,
        quantity,
        price: product.discountedPrice || product.price,
        totalPrice: (product.discountedPrice || product.price) * quantity,
      });
      await this.cartItemRepository.save(cartItem);

      // if other items exists, push to array else create a new one
      if (cart.items) {
        cart.items.push(cartItem);
      } else {
        cart.items = [cartItem];
      }
    }

    // now we update the total amount of all the items
    cart.totalAmount = cart.items.reduce(
      (total, item) => total + item.totalPrice,
      0,
    );
    cart.lastActivityAt = new Date();

    await this.cartRepository.save(cart);

    return this.getCart(user);
  }

  // updating cart quantity
  async updateCartItem(
    userId: string,
    updateCartItemDto: UpdateCartItemDto,
  ): Promise<Cart> {
    const { cartItemId, quantity } = updateCartItemDto;

    // find the cart item
    const cartItem = await this.cartItemRepository.findOne({
      where: { id: cartItemId },
      relations: ['cart'],
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    // checking if the cart belongs to the user
    if (cartItem.cart.userId !== userId) {
      throw new BadRequestException('Cart item does not belong to user');
    }

    // checking product stock
    const product = await this.productService.findOne(cartItem.productId);

    if (product.stockQuantity < quantity) {
      throw new BadRequestException('Not enough stock available');
    }

    // update the item
    if (quantity === 0) {
      await this.cartItemRepository.remove(cartItem);
    } else {
      cartItem.quantity = quantity;
      cartItem.totalPrice = cartItem.price * quantity;
      await this.cartItemRepository.save(cartItem);
    }

    return this.updateCartTotal(userId);
  }

  // removing item from cart
  async removeFromCart(userId: string, cartItemId: string): Promise<Cart> {
    const cartItem = await this.cartItemRepository.findOne({
      where: { id: cartItemId },
      relations: ['cart'],
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    if (cartItem.cart.userId !== userId) {
      throw new BadRequestException('Cart item does not belong to user');
    }

    await this.cartItemRepository.remove(cartItem);

    return this.updateCartTotal(userId);
  }

  // clear cart
  async clearCart(userId: string): Promise<Cart> {
    const cart = await this.getCart(userId);

    // remove all items
    if (cart.items?.length > 0) {
      await this.cartItemRepository.remove(cart.items);
    }
    
    // update cart
    cart.items = [];
    cart.totalAmount = 0;
    cart.lastActivityAt = new Date();

    await this.cartRepository.save(cart);

    return cart;
  }

  // private method to update the total
  private async updateCartTotal(userId: string): Promise<Cart> {
    const cart = await this.getCart(userId);

    cart.totalAmount = cart.items.reduce(
      (total, item) => total + item.totalPrice,
      0,
    );
    cart.lastActivityAt = new Date();

    await this.cartRepository.save(cart);

    return this.getCart(userId);
  }
}
