import { BaseEntity } from 'src/common/entities/base.entity';
import { Product } from 'src/modules/product/entities/product.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Order } from './order.entity';
import { PRODUCT_UNIT } from 'src/modules/product/entities/product.entity';

@Entity()
export class OrderItem extends BaseEntity {
  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column()
  orderId: string;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column()
  productId: string;

  // Historical product data at time of purchase
  @Column({ length: 255 })
  productName: string;

  @Column({ length: 1000, nullable: true })
  productDescription?: string;

  @Column({ length: 255, nullable: true })
  productImage?: string;

  @Column({ type: 'simple-array', nullable: true })
  productImages?: string[];

  @Column({ type: 'enum', enum: PRODUCT_UNIT, default: PRODUCT_UNIT.PIECE })
  productUnit: PRODUCT_UNIT;

  @Column({ length: 50, nullable: true })
  productSku?: string;

  @Column({ nullable: true })
  categoryId?: string;

  @Column({ length: 255, nullable: true })
  categoryName?: string;

  // Order item specific data
  @Column({ default: 1 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  originalPrice?: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discountPercentage: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;
}
