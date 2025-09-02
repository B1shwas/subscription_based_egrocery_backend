import { BaseEntity } from 'src/common/entities/base.entity';
import { Product } from 'src/modules/product/entities/product.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Subscription } from './subscription.entity';

@Entity()
export class SubscriptionItem extends BaseEntity {
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  unitPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @Column({ default: false })
  isCustomized: boolean;

  @Column({ type: 'text', nullable: true })
  customizationNote: string;

  @ManyToOne(
    () => Subscription,
    (subscription) => subscription.subscriptionItems,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({ name: 'subscriptionId' })
  subscription: Subscription;

  @Column()
  subscriptionId: string;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column()
  productId: string;
}
