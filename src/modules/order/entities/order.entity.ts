import { BaseEntity } from 'src/common/entities/base.entity';
import { User } from 'src/modules/user/entities/user.entity';
import { Address } from 'src/modules/address/entity/address.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Index,
} from 'typeorm';
import { OrderItem } from 'src/modules/order/entities/order-item.entity';
import { OrderPaymentMethod, OrderStatus } from '../enum/order.enum';

@Entity()
export class Order extends BaseEntity {
  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Index()
  @Column()
  userId: string;

  @ManyToOne(() => Address, { nullable: true })
  @JoinColumn({ name: 'shippingAddressId' })
  shippingAddress?: Address;

  @Column({ nullable: true })
  shippingAddressId?: string;

  @OneToMany(() => OrderItem, (item: OrderItem) => item.order, {
    cascade: true,
    eager: true,
  })
  items: OrderItem[];

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  shippingFee: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  @Column({
    type: 'enum',
    enum: OrderPaymentMethod,
    default: OrderPaymentMethod.COD,
  })
  paymentMethod: OrderPaymentMethod;

  @Column({ default: false })
  isPaid: boolean;

  @Column({ type: 'timestamp', nullable: true })
  paidAt?: Date;

  // Additional tracking fields
  @Column({ length: 50, nullable: true })
  orderNumber?: string;

  @Column({ type: 'simple-json', nullable: true })
  shippingAddressSnapshot?: {
    province: string;
    district: string;
    city: string;
    street: string;
    postalCode?: string;
    addressCategory: string;
  };

  @Column({ type: 'timestamp', nullable: true })
  confirmedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  shippedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  deliveredAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt?: Date;

  @Column({ length: 500, nullable: true })
  cancelReason?: string;

  @Column({ length: 500, nullable: true })
  notes?: string;
}
