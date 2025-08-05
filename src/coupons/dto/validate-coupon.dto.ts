import { IsNotEmpty, IsString, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ValidateCouponDto {
  @ApiProperty({
    description: 'Coupon code',
    example: 'SAVE20',
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({
    description: 'Order amount',
    example: 150.00,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  orderAmount: number;
}