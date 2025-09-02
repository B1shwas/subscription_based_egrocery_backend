import { BaseEntity } from 'src/common/entities/base.entity';
import { User } from 'src/modules/user/entities/user.entity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { SubscriptionStatus } from '../enum/subscription-status.enum';
import { SubscriptionPlan } from './subscription-plan.entity';
import { SubscriptionItem } from './subscription-item.entity';

@Entity()
export class Subscription extends BaseEntity {
  @Column({
    type: 'enum',
    enum: SubscriptionStatus,
    default: SubscriptionStatus.ACTIVE,
  })
  status: SubscriptionStatus;

  @Column({ type: 'timestamp' })
  startDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  endDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  nextDeliveryDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastDeliveryDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discountAmount: number;

  @Column({ type: 'simple-json', nullable: true })
  deliveryPreferences: {
    timeSlot?: string;
    instructions?: string;
    frequency?: string;
  };

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ default: 0 })
  deliveryCount: number;

  @Column({ type: 'timestamp', nullable: true })
  pausedUntil: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => SubscriptionPlan, (plan) => plan.subscriptions)
  @JoinColumn({ name: 'subscriptionPlanId' })
  subscriptionPlan: SubscriptionPlan;

  @Column()
  subscriptionPlanId: string;

  @OneToMany(() => SubscriptionItem, (item) => item.subscription, {
    cascade: true,
  })
  subscriptionItems: SubscriptionItem[];
}
