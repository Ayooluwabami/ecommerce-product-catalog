import { IsNumber, IsOptional, IsBoolean, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateInventoryDto {
  @ApiProperty({
    description: 'Stock quantity',
    example: 100,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  quantity?: number;

  @ApiProperty({
    description: 'Reserved stock quantity',
    example: 5,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  reservedQuantity?: number;

  @ApiProperty({
    description: 'Low stock threshold',
    example: 10,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  lowStockThreshold?: number;

  @ApiProperty({
    description: 'Whether to track quantity',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  trackQuantity?: boolean;

  @ApiProperty({
    description: 'Whether to allow backorders',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  allowBackorders?: boolean;
}