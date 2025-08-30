import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPositive, IsUUID } from 'class-validator';

export class UpdateCartItemDto {
  @ApiProperty({
    description: 'Cart item ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  cartItemId: string;

  @ApiProperty({
    description: 'New quantity of the product',
    example: 3,
    minimum: 0,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  quantity: number;
}
