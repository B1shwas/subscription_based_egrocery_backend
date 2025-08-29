import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PRODUCT_UNIT } from '../entities/product.entity';
import { Type } from 'class-transformer';

export class NutritionalInfoDto {
  @ApiPropertyOptional({
    description: 'Calories per serving',
    example: 120,
  })
  @IsNumber()
  @IsOptional()
  calories?: number;

  @ApiPropertyOptional({
    description: 'Protein content in grams',
    example: 5,
  })
  @IsNumber()
  @IsOptional()
  protein?: number;

  @ApiPropertyOptional({
    description: 'Fat content in grams',
    example: 2.5,
  })
  @IsNumber()
  @IsOptional()
  fat?: number;

  @ApiPropertyOptional({
    description: 'Carbohydrates content in grams',
    example: 22,
  })
  @IsNumber()
  @IsOptional()
  carbohydrates?: number;

  @ApiPropertyOptional({
    description: 'Fiber content in grams',
    example: 3,
  })
  @IsNumber()
  @IsOptional()
  fiber?: number;

  @ApiPropertyOptional({
    description: 'Sugar content in grams',
    example: 12,
  })
  @IsNumber()
  @IsOptional()
  sugar?: number;

  @ApiPropertyOptional({
    description: 'Sodium content in milligrams',
    example: 50,
  })
  @IsNumber()
  @IsOptional()
  sodium?: number;
}

export class CreateProductDto {
  @ApiProperty({
    description: 'The name of the product',
    example: 'Organic Honeycrisp Apple',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({
    description: 'Description of the product',
    example:
      'Sweet, crisp, and juicy apples grown on our partner organic farms',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description: string;

  @ApiProperty({
    description: 'Regular price of the product',
    example: 3.99,
  })
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  price: number;

  @ApiPropertyOptional({
    description: 'Discounted price of the product, if on sale',
    example: 2.99,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  discountedPrice?: number;

  @ApiPropertyOptional({
    description: 'Discount percentage',
    example: 25,
    default: 0,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  discountPercentage?: number;

  @ApiProperty({
    description: 'Quantity available in stock',
    example: 100,
    default: 0,
  })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  stockQuantity: number;

  @ApiProperty({
    description: 'Unit of measurement for the product',
    enum: PRODUCT_UNIT,
    example: PRODUCT_UNIT.KILOGRAM,
    default: PRODUCT_UNIT.PIECE,
  })
  @IsEnum(PRODUCT_UNIT)
  unit: PRODUCT_UNIT;

  @ApiPropertyOptional({
    description: 'Array of image URLs for the product',
    example: ['/uploads/products/apple1.jpg', '/uploads/products/apple2.jpg'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  imageUrls?: string[];

  @ApiPropertyOptional({
    description: 'Thumbnail image URL for the product',
    example: '/uploads/products/apple-thumb.jpg',
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  thumbnailUrl?: string;

  @ApiPropertyOptional({
    description: 'Whether the product is active and available for purchase',
    example: true,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Whether the product is featured on the homepage',
    example: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @ApiPropertyOptional({
    description: 'Nutritional information for the product',
    type: NutritionalInfoDto,
  })
  @IsObject()
  @IsOptional()
  nutritionalInfo?: NutritionalInfoDto;

  @ApiPropertyOptional({
    description: 'Tags for the product',
    example: ['organic', 'fruit', 'fresh'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional({
    description: 'Weight of the product',
    example: 0.2,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  weight?: number;

  @ApiPropertyOptional({
    description: 'Unit of weight',
    example: 'kg',
  })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  weightUnit?: string;

  @ApiPropertyOptional({
    description: 'Minimum quantity that can be ordered',
    example: 2,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  minimumOrderQuantity?: number;

  @ApiPropertyOptional({
    description: 'Stock Keeping Unit (SKU) code',
    example: 'APL-ORG-001',
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  sku?: string;

  @ApiPropertyOptional({
    description: 'Barcode (UPC, EAN, etc.)',
    example: '123456789012',
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  barcode?: string;

  @ApiProperty({
    description: 'Category ID of the product',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  @IsNotEmpty()
  categoryId: string;
}

export class UpdateProductDto {
  @ApiPropertyOptional({
    description: 'The name of the product',
    example: 'Organic Honeycrisp Apple - Premium',
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({
    description: 'Description of the product',
    example:
      'Premium sweet, crisp, and juicy apples grown on our partner organic farms',
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  description?: string;

  @ApiPropertyOptional({
    description: 'Regular price of the product',
    example: 4.49,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  price?: number;

  @ApiPropertyOptional({
    description: 'Discounted price of the product, if on sale',
    example: 3.49,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  discountedPrice?: number;

  @ApiPropertyOptional({
    description: 'Discount percentage',
    example: 22,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  discountPercentage?: number;

  @ApiPropertyOptional({
    description: 'Quantity available in stock',
    example: 75,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  stockQuantity?: number;

  @ApiPropertyOptional({
    description: 'Unit of measurement for the product',
    enum: PRODUCT_UNIT,
    example: PRODUCT_UNIT.KILOGRAM,
  })
  @IsEnum(PRODUCT_UNIT)
  @IsOptional()
  unit?: PRODUCT_UNIT;

  @ApiPropertyOptional({
    description: 'Array of image URLs for the product',
    example: [
      '/uploads/products/premium-apple1.jpg',
      '/uploads/products/premium-apple2.jpg',
    ],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  imageUrls?: string[];

  @ApiPropertyOptional({
    description: 'Thumbnail image URL for the product',
    example: '/uploads/products/premium-apple-thumb.jpg',
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  thumbnailUrl?: string;

  @ApiPropertyOptional({
    description: 'Whether the product is active and available for purchase',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Whether the product is featured on the homepage',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @ApiPropertyOptional({
    description: 'Nutritional information for the product',
    type: NutritionalInfoDto,
  })
  @IsObject()
  @IsOptional()
  nutritionalInfo?: NutritionalInfoDto;

  @ApiPropertyOptional({
    description: 'Tags for the product',
    example: ['organic', 'fruit', 'fresh', 'premium'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional({
    description: 'Weight of the product',
    example: 0.25,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  weight?: number;

  @ApiPropertyOptional({
    description: 'Unit of weight',
    example: 'kg',
  })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  weightUnit?: string;

  @ApiPropertyOptional({
    description: 'Minimum quantity that can be ordered',
    example: 3,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  minimumOrderQuantity?: number;

  @ApiPropertyOptional({
    description: 'Stock Keeping Unit (SKU) code',
    example: 'APL-ORG-PREM-001',
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  sku?: string;

  @ApiPropertyOptional({
    description: 'Barcode (UPC, EAN, etc.)',
    example: '123456789013',
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  barcode?: string;

  @ApiPropertyOptional({
    description: 'Category ID of the product',
    example: 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
  })
  @IsUUID()
  @IsOptional()
  categoryId?: string;
}
