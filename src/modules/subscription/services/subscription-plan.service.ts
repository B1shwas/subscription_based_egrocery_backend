import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SubscriptionPlan } from '../entities/subscription-plan.entity';
import { SubscriptionPlanItem } from '../entities/subscription-plan-item.entity';
import { CreateSubscriptionPlanDto, UpdateSubscriptionPlanDto } from '../dtos';
import { SubscriptionFrequency } from '../enum/subscription-frequency.enum';
import { SubscriptionPlanType } from '../enum/subscription-plan-type.enum';

@Injectable()
export class SubscriptionPlanService {
  constructor(
    @InjectRepository(SubscriptionPlan)
    private readonly subscriptionPlanRepository: Repository<SubscriptionPlan>,
    @InjectRepository(SubscriptionPlanItem)
    private readonly subscriptionPlanItemRepository: Repository<SubscriptionPlanItem>,
  ) {}

  async create(
    createSubscriptionPlanDto: CreateSubscriptionPlanDto,
  ): Promise<SubscriptionPlan> {
    // Calculate discount percentage if needed
    if (
      createSubscriptionPlanDto.discountedPrice &&
      createSubscriptionPlanDto.price &&
      !createSubscriptionPlanDto.discountPercentage
    ) {
      const discountAmount =
        createSubscriptionPlanDto.price -
        createSubscriptionPlanDto.discountedPrice;
      createSubscriptionPlanDto.discountPercentage = Math.round(
        (discountAmount / createSubscriptionPlanDto.price) * 100,
      );
    }

    // Create the subscription plan
    const subscriptionPlan = this.subscriptionPlanRepository.create({
      ...createSubscriptionPlanDto,
      planItems: [], // We'll handle this separately
    });

    const savedPlan =
      await this.subscriptionPlanRepository.save(subscriptionPlan);

    // Create plan items
    if (
      createSubscriptionPlanDto.planItems &&
      createSubscriptionPlanDto.planItems.length > 0
    ) {
      const planItems = createSubscriptionPlanDto.planItems.map((item) =>
        this.subscriptionPlanItemRepository.create({
          ...item,
          subscriptionPlanId: savedPlan.id,
        }),
      );

      await this.subscriptionPlanItemRepository.save(planItems);
    }

    return this.findOne(savedPlan.id);
  }

  async findAll(filters?: {
    planType?: SubscriptionPlanType;
    frequency?: SubscriptionFrequency;
    isActive?: boolean;
    isFeatured?: boolean;
  }): Promise<SubscriptionPlan[]> {
    const queryBuilder = this.subscriptionPlanRepository
      .createQueryBuilder('plan')
      .leftJoinAndSelect('plan.planItems', 'planItem')
      .leftJoinAndSelect('planItem.product', 'product')
      .where('plan.deletedAt IS NULL');

    if (filters?.planType) {
      queryBuilder.andWhere('plan.planType = :planType', {
        planType: filters.planType,
      });
    }

    if (filters?.frequency) {
      queryBuilder.andWhere('plan.frequency = :frequency', {
        frequency: filters.frequency,
      });
    }

    if (filters?.isActive !== undefined) {
      queryBuilder.andWhere('plan.isActive = :isActive', {
        isActive: filters.isActive,
      });
    }

    if (filters?.isFeatured !== undefined) {
      queryBuilder.andWhere('plan.isFeatured = :isFeatured', {
        isFeatured: filters.isFeatured,
      });
    }

    return queryBuilder.getMany();
  }

  async findOne(id: string): Promise<SubscriptionPlan> {
    const subscriptionPlan = await this.subscriptionPlanRepository
      .createQueryBuilder('plan')
      .leftJoinAndSelect('plan.planItems', 'planItem')
      .leftJoinAndSelect('planItem.product', 'product')
      .leftJoinAndSelect('product.category', 'category')
      .where('plan.id = :id', { id })
      .andWhere('plan.deletedAt IS NULL')
      .getOne();

    if (!subscriptionPlan) {
      throw new NotFoundException('Subscription plan not found');
    }

    return subscriptionPlan;
  }

  async update(
    id: string,
    updateSubscriptionPlanDto: UpdateSubscriptionPlanDto,
  ): Promise<SubscriptionPlan> {
    const subscriptionPlan = await this.findOne(id);

    // Calculate discount percentage if needed
    if (
      updateSubscriptionPlanDto.discountedPrice &&
      (updateSubscriptionPlanDto.price || subscriptionPlan.price) &&
      !updateSubscriptionPlanDto.discountPercentage
    ) {
      const price = updateSubscriptionPlanDto.price || subscriptionPlan.price;
      const discountAmount =
        Number(price) - updateSubscriptionPlanDto.discountedPrice;
      updateSubscriptionPlanDto.discountPercentage = Math.round(
        (discountAmount / Number(price)) * 100,
      );
    }

    // Update the subscription plan
    await this.subscriptionPlanRepository.update(id, {
      ...updateSubscriptionPlanDto,
      planItems: undefined, // Don't update through relation here
    });

    // Update plan items if provided
    if (updateSubscriptionPlanDto.planItems) {
      // Remove existing plan items
      await this.subscriptionPlanItemRepository.delete({
        subscriptionPlanId: id,
      });

      // Add new plan items
      if (updateSubscriptionPlanDto.planItems.length > 0) {
        const planItems = updateSubscriptionPlanDto.planItems.map((item) =>
          this.subscriptionPlanItemRepository.create({
            ...item,
            subscriptionPlanId: id,
          }),
        );

        await this.subscriptionPlanItemRepository.save(planItems);
      }
    }

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const subscriptionPlan = await this.findOne(id);

    // Soft delete
    await this.subscriptionPlanRepository.update(id, {
      deletedAt: new Date(),
    });
  }

  async findFeaturedPlans(): Promise<SubscriptionPlan[]> {
    return this.findAll({ isFeatured: true, isActive: true });
  }

  async findByType(
    planType: SubscriptionPlanType,
  ): Promise<SubscriptionPlan[]> {
    return this.findAll({ planType, isActive: true });
  }

  async findByFrequency(
    frequency: SubscriptionFrequency,
  ): Promise<SubscriptionPlan[]> {
    return this.findAll({ frequency, isActive: true });
  }
}
