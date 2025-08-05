import { IsNumber, IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum AdjustmentType {
  INCREASE = 'increase',
  DECREASE = 'decrease',
  SET = 'set',
}

export class InventoryAdjustmentDto {
  @ApiProperty({
    description: 'Adjustment type',
    enum: AdjustmentType,
    example: AdjustmentType.INCREASE,
  })
  @IsEnum(AdjustmentType)
  type: AdjustmentType;

  @ApiProperty({
    description: 'Quantity to adjust',
    example: 50,
  })
  @IsNumber()
  quantity: number;

  @ApiProperty({
    description: 'Reason for adjustment',
    example: 'Stock received from supplier',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason?: string;
}