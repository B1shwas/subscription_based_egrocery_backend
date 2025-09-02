import { BaseEntity } from 'src/common/entities/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { SubscriptionFrequency } from '../enum/subscription-frequency.enum';
import { SubscriptionPlanType } from '../enum/subscription-plan-type.enum';

@Entity()
export class SubscriptionPlan extends BaseEntity {
  @Column({ length: 255 })
  name: string;

  @Column({ length: 1000 })
  description: string;

  @Column({ type: 'enum', enum: SubscriptionPlanType })
  planType: SubscriptionPlanType;

  @Column({ type: 'enum', enum: SubscriptionFrequency })
  frequency: SubscriptionFrequency;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discountedPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discountPercentage: number;

  @Column({ nullable: true })
  maxCustomizations: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isFeatured: boolean;

  @Column({ type: 'simple-array', nullable: true })
  imageUrls: string[];

  @Column({ length: 255, nullable: true })
  thumbnailUrl: string;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @Column({ nullable: true })
  servingSize: number;

  @Column({ type: 'simple-json', nullable: true })
  nutritionalInfo: {
    totalCalories?: number;
    totalProtein?: number;
    totalFat?: number;
    totalCarbs?: number;
  };

  @Column({ type: 'simple-json', nullable: true })
  features: string[];

  @OneToMany('SubscriptionPlanItem', 'subscriptionPlan', {
    cascade: true,
  })
  planItems: any[];

  @OneToMany('Subscription', 'subscriptionPlan')
  subscriptions: any[];
}
