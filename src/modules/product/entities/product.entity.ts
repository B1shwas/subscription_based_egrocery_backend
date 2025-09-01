import { BaseEntity } from 'src/common/entities/base.entity';
import { Category } from 'src/modules/category/entities/category.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

export enum PRODUCT_UNIT {
  KILOGRAM = 'kg',
  GRAM = 'g',
  LITRE = 'l',
  MILLILITRE = 'ml',
  PIECE = 'pc',
  DOZEN = 'dozen',
  PACK = 'pack',
  BUNDLE = 'bundle',
}

@Entity()
export class Product extends BaseEntity {
  @Column({ length: 255 })
  name: string;

  @Column({ length: 1000 })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discountedPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discountPercentage: number;

  @Column({ default: 0 })
  stockQuantity: number;

  @Column({ type: 'enum', enum: PRODUCT_UNIT, default: PRODUCT_UNIT.PIECE })
  unit: PRODUCT_UNIT;

  @Column({ type: 'simple-array', nullable: true })
  imageUrls: string[];

  @Column({ length: 255, nullable: true })
  thumbnailUrl: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isFeatured: boolean;

  @Column({ type: 'simple-json', nullable: true })
  nutritionalInfo: {
    calories?: number;
    protein?: number;
    fat?: number;
    carbohydrates?: number;
    fiber?: number;
    sugar?: number;
    sodium?: number;
  };

  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @Column({ nullable: true, type: 'decimal' })
  weight: number;

  @Column({ type: 'varchar', length: 10, nullable: true })
  weightUnit: string;

  @Column({ nullable: true })
  minimumOrderQuantity: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  sku: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  barcode: string;

  @Column({ default: 0 })
  averageRating: number;

  @Column({ default: 0 })
  reviewCount: number;

  @ManyToOne(() => Category, (category) => category.products)
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @Column()
  categoryId: string;
}
