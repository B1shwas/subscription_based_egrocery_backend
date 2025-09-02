import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { SubscriptionFrequency } from '../enum/subscription-frequency.enum';
import { SubscriptionPlanType } from '../enum/subscription-plan-type.enum';

class SubscriptionPlanItemDto {
  @ApiProperty({
    description: 'Product ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({
    description: 'Quantity of the product',
    example: 2,
    minimum: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  quantity: number;

  @ApiProperty({
    description: 'Is this item optional in the plan',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isOptional?: boolean;

  @ApiProperty({
    description: 'Can this item be customized',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isCustomizable?: boolean;

  @ApiProperty({
    description: 'Alternative product IDs',
    example: ['123e4567-e89b-12d3-a456-426614174001'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  alternativeProductIds?: string[];
}

export class CreateSubscriptionPlanDto {
  @ApiProperty({
    description: 'Name of the subscription plan',
    example: 'Healthy Family Weekly Plan',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Description of the subscription plan',
    example: 'A comprehensive weekly plan for healthy family meals',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Type of subscription plan',
    enum: SubscriptionPlanType,
    example: SubscriptionPlanType.FAMILY,
  })
  @IsNotEmpty()
  @IsEnum(SubscriptionPlanType)
  planType: SubscriptionPlanType;

  @ApiProperty({
    description: 'Frequency of delivery',
    enum: SubscriptionFrequency,
    example: SubscriptionFrequency.WEEKLY,
  })
  @IsNotEmpty()
  @IsEnum(SubscriptionFrequency)
  frequency: SubscriptionFrequency;

  @ApiProperty({
    description: 'Price of the subscription plan',
    example: 49.99,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  price: number;

  @ApiProperty({
    description: 'Discounted price',
    example: 39.99,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  discountedPrice?: number;

  @ApiProperty({
    description: 'Discount percentage',
    example: 20,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  discountPercentage?: number;

  @ApiProperty({
    description: 'Maximum customizations allowed',
    example: 3,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  maxCustomizations?: number;

  @ApiProperty({
    description: 'Is the plan active',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Is the plan featured',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({
    description: 'Image URLs for the plan',
    example: ['https://example.com/image1.jpg'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  imageUrls?: string[];

  @ApiProperty({
    description: 'Thumbnail URL',
    example: 'https://example.com/thumbnail.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  thumbnailUrl?: string;

  @ApiProperty({
    description: 'Serving size',
    example: 4,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  servingSize?: number;

  @ApiProperty({
    description: 'Plan features',
    example: ['Organic products', 'Free delivery', 'Customizable'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @ApiProperty({
    description: 'Items included in the plan',
    type: [SubscriptionPlanItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubscriptionPlanItemDto)
  planItems: SubscriptionPlanItemDto[];
}
