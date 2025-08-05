import { IsNotEmpty, IsString, IsNumber, IsOptional, IsBoolean, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateShippingMethodDto {
  @ApiProperty({
    description: 'Shipping method name',
    example: 'Standard Shipping',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Shipping method description',
    example: 'Delivery within 5-7 business days',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Shipping price',
    example: 9.99,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({
    description: 'Estimated delivery days',
    example: 5,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  estimatedDays: number;

  @ApiProperty({
    description: 'Whether the shipping method is active',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}