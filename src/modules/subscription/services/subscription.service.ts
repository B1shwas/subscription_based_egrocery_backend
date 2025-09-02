import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Subscription } from '../entities/subscription.entity';
import { SubscriptionItem } from '../entities/subscription-item.entity';
import { SubscribeToePlanDto, UpdateSubscriptionDto } from '../dtos';
import { SubscriptionStatus } from '../enum/subscription-status.enum';
import { SubscriptionPlanService } from './subscription-plan.service';

@Injectable()
export class SubscriptionService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepository: Repository<Subscription>,
    @InjectRepository(SubscriptionItem)
    private readonly subscriptionItemRepository: Repository<SubscriptionItem>,
    private readonly subscriptionPlanService: SubscriptionPlanService,
  ) {}

  async subscribe(
    userId: string,
    subscribeDto: SubscribeToePlanDto,
  ): Promise<Subscription> {
    // Get subscription plan
    const subscriptionPlan = await this.subscriptionPlanService.findOne(
      subscribeDto.subscriptionPlanId,
    );

    if (!subscriptionPlan.isActive) {
      throw new BadRequestException('Subscription plan is not active');
    }

    // Calculate next delivery date based on frequency
    const startDate = new Date(subscribeDto.startDate);
    const nextDeliveryDate = new Date(startDate);

    if (subscriptionPlan.frequency === 'weekly') {
      nextDeliveryDate.setDate(nextDeliveryDate.getDate() + 7);
    } else if (subscriptionPlan.frequency === 'monthly') {
      nextDeliveryDate.setMonth(nextDeliveryDate.getMonth() + 1);
    }

    // Calculate total price (use discounted price if available)
    const planPrice =
      subscriptionPlan.discountedPrice || subscriptionPlan.price;

    // Create subscription
    const subscription = this.subscriptionRepository.create({
      userId,
      subscriptionPlanId: subscribeDto.subscriptionPlanId,
      startDate,
      nextDeliveryDate,
      totalPrice: planPrice,
      deliveryPreferences: subscribeDto.deliveryPreferences,
      notes: subscribeDto.notes,
      status: SubscriptionStatus.ACTIVE,
    });

    const savedSubscription =
      await this.subscriptionRepository.save(subscription);

    // Create subscription items based on plan items
    const subscriptionItems = subscriptionPlan.planItems.map((planItem) => {
      // Check for customizations
      const customization = subscribeDto.customizations?.find(
        (c) => c.productId === planItem.productId,
      );

      return this.subscriptionItemRepository.create({
        subscriptionId: savedSubscription.id,
        productId: customization?.replacementProductId || planItem.productId,
        quantity: planItem.quantity,
        unitPrice: planItem.product.discountedPrice || planItem.product.price,
        totalPrice:
          Number(planItem.product.discountedPrice || planItem.product.price) *
          Number(planItem.quantity),
        isCustomized: !!customization,
        customizationNote: customization?.note,
      });
    });

    await this.subscriptionItemRepository.save(subscriptionItems);

    return this.findOne(savedSubscription.id, userId);
  }

  async findByUser(
    userId: string,
    filters?: { status?: SubscriptionStatus },
  ): Promise<Subscription[]> {
    const queryBuilder = this.subscriptionRepository
      .createQueryBuilder('subscription')
      .leftJoinAndSelect('subscription.subscriptionPlan', 'plan')
      .leftJoinAndSelect('subscription.subscriptionItems', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .where('subscription.userId = :userId', { userId })
      .andWhere('subscription.deletedAt IS NULL')
      .orderBy('subscription.createdAt', 'DESC');

    if (filters?.status) {
      queryBuilder.andWhere('subscription.status = :status', {
        status: filters.status,
      });
    }

    return queryBuilder.getMany();
  }

  async findOne(id: string, userId?: string): Promise<Subscription> {
    const queryBuilder = this.subscriptionRepository
      .createQueryBuilder('subscription')
      .leftJoinAndSelect('subscription.subscriptionPlan', 'plan')
      .leftJoinAndSelect('subscription.subscriptionItems', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .leftJoinAndSelect('product.category', 'category')
      .where('subscription.id = :id', { id })
      .andWhere('subscription.deletedAt IS NULL');

    if (userId) {
      queryBuilder.andWhere('subscription.userId = :userId', { userId });
    }

    const subscription = await queryBuilder.getOne();

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return subscription;
  }

  async update(
    id: string,
    userId: string,
    updateSubscriptionDto: UpdateSubscriptionDto,
  ): Promise<Subscription> {
    const subscription = await this.findOne(id, userId);

    // Update subscription
    await this.subscriptionRepository.update(id, updateSubscriptionDto);

    return this.findOne(id, userId);
  }

  async cancel(id: string, userId: string): Promise<Subscription> {
    const subscription = await this.findOne(id, userId);

    if (subscription.status === SubscriptionStatus.CANCELLED) {
      throw new BadRequestException('Subscription is already cancelled');
    }

    await this.subscriptionRepository.update(id, {
      status: SubscriptionStatus.CANCELLED,
      endDate: new Date(),
    });

    return this.findOne(id, userId);
  }

  async pause(
    id: string,
    userId: string,
    pausedUntil?: Date,
  ): Promise<Subscription> {
    const subscription = await this.findOne(id, userId);

    if (subscription.status !== SubscriptionStatus.ACTIVE) {
      throw new BadRequestException('Only active subscriptions can be paused');
    }

    await this.subscriptionRepository.update(id, {
      status: SubscriptionStatus.PAUSED,
      pausedUntil:
        pausedUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default 30 days
    });

    return this.findOne(id, userId);
  }

  async resume(id: string, userId: string): Promise<Subscription> {
    const subscription = await this.findOne(id, userId);

    if (subscription.status !== SubscriptionStatus.PAUSED) {
      throw new BadRequestException('Only paused subscriptions can be resumed');
    }

    // Calculate next delivery date
    const now = new Date();
    const nextDeliveryDate = new Date(now);

    if (subscription.subscriptionPlan.frequency === 'weekly') {
      nextDeliveryDate.setDate(nextDeliveryDate.getDate() + 7);
    } else if (subscription.subscriptionPlan.frequency === 'monthly') {
      nextDeliveryDate.setMonth(nextDeliveryDate.getMonth() + 1);
    }

    await this.subscriptionRepository.update(id, {
      status: SubscriptionStatus.ACTIVE,
      pausedUntil: undefined,
      nextDeliveryDate,
    });

    return this.findOne(id, userId);
  }

  // Admin methods
  async findAll(filters?: {
    status?: SubscriptionStatus;
    userId?: string;
  }): Promise<Subscription[]> {
    const queryBuilder = this.subscriptionRepository
      .createQueryBuilder('subscription')
      .leftJoinAndSelect('subscription.user', 'user')
      .leftJoinAndSelect('subscription.subscriptionPlan', 'plan')
      .where('subscription.deletedAt IS NULL')
      .orderBy('subscription.createdAt', 'DESC');

    if (filters?.status) {
      queryBuilder.andWhere('subscription.status = :status', {
        status: filters.status,
      });
    }

    if (filters?.userId) {
      queryBuilder.andWhere('subscription.userId = :userId', {
        userId: filters.userId,
      });
    }

    return queryBuilder.getMany();
  }

  async getSubscriptionStats(): Promise<any> {
    const totalSubscriptions = await this.subscriptionRepository.count({
      where: { deletedAt: IsNull() },
    });

    const activeSubscriptions = await this.subscriptionRepository.count({
      where: { status: SubscriptionStatus.ACTIVE, deletedAt: IsNull() },
    });

    const pausedSubscriptions = await this.subscriptionRepository.count({
      where: { status: SubscriptionStatus.PAUSED, deletedAt: IsNull() },
    });

    const cancelledSubscriptions = await this.subscriptionRepository.count({
      where: { status: SubscriptionStatus.CANCELLED, deletedAt: IsNull() },
    });

    return {
      total: totalSubscriptions,
      active: activeSubscriptions,
      paused: pausedSubscriptions,
      cancelled: cancelledSubscriptions,
    };
  }
}
