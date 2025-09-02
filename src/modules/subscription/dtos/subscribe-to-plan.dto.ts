import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class CustomizationDto {
  @ApiProperty({
    description: 'Product ID to customize',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  productId: string;

  @ApiProperty({
    description: 'Replacement product ID',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsNotEmpty()
  @IsUUID()
  replacementProductId: string;

  @ApiProperty({
    description: 'Customization note',
    example: 'Replace with organic variant',
    required: false,
  })
  @IsOptional()
  @IsString()
  note?: string;
}

export class SubscribeToePlanDto {
  @ApiProperty({
    description: 'Subscription plan ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  subscriptionPlanId: string;

  @ApiProperty({
    description: 'Start date for the subscription',
    example: '2025-09-02T00:00:00.000Z',
  })
  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @ApiProperty({
    description: 'Delivery preferences',
    example: {
      timeSlot: 'morning',
      instructions: 'Leave at front door',
    },
    required: false,
  })
  @IsOptional()
  deliveryPreferences?: {
    timeSlot?: string;
    instructions?: string;
  };

  @ApiProperty({
    description: 'Additional notes',
    example: 'Please call before delivery',
    required: false,
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Customizations for the subscription',
    type: [CustomizationDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomizationDto)
  customizations?: CustomizationDto[];
}
