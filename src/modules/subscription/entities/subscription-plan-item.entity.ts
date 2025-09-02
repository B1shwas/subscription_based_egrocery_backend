import { BaseEntity } from 'src/common/entities/base.entity';
import { Product } from 'src/modules/product/entities/product.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { SubscriptionPlan } from './subscription-plan.entity';

@Entity()
export class SubscriptionPlanItem extends BaseEntity {
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 1 })
  quantity: number;

  @Column({ default: false })
  isOptional: boolean;

  @Column({ default: true })
  isCustomizable: boolean;

  @Column({ type: 'simple-array', nullable: true })
  alternativeProductIds: string[];

  @ManyToOne(() => SubscriptionPlan, (plan) => plan.planItems, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'subscriptionPlanId' })
  subscriptionPlan: SubscriptionPlan;

  @Column()
  subscriptionPlanId: string;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column()
  productId: string;
}
