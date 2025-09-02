import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { SubscriptionStatus } from '../enum/subscription-status.enum';

export class UpdateSubscriptionDto {
  @ApiProperty({
    description: 'Subscription status',
    enum: SubscriptionStatus,
    example: SubscriptionStatus.PAUSED,
    required: false,
  })
  @IsOptional()
  @IsEnum(SubscriptionStatus)
  status?: SubscriptionStatus;

  @ApiProperty({
    description: 'End date for the subscription',
    example: '2025-12-02T00:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({
    description: 'Next delivery date',
    example: '2025-09-09T00:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  nextDeliveryDate?: string;

  @ApiProperty({
    description: 'Delivery preferences',
    example: {
      timeSlot: 'evening',
      instructions: 'Ring doorbell twice',
    },
    required: false,
  })
  @IsOptional()
  deliveryPreferences?: {
    timeSlot?: string;
    instructions?: string;
    frequency?: string;
  };

  @ApiProperty({
    description: 'Additional notes',
    example: 'Updated delivery instructions',
    required: false,
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Pause subscription until this date',
    example: '2025-09-15T00:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  pausedUntil?: string;
}
