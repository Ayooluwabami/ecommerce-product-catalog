import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  UseGuards,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { InventoryAdjustmentDto } from './dto/inventory-adjustment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, Role } from '../common/decorators/roles.decorator';

@ApiTags('Inventory')
@Controller('api/v1/inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all inventory records (Admin only)' })
  @ApiResponse({ status: 200, description: 'Inventory records retrieved successfully' })
  findAll() {
    return this.inventoryService.findAll();
  }

  @Get('low-stock')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get low stock items (Admin only)' })
  @ApiResponse({ status: 200, description: 'Low stock items retrieved successfully' })
  findLowStock() {
    return this.inventoryService.findLowStock();
  }

  @Get(':productId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get inventory for a specific product (Admin only)' })
  @ApiResponse({ status: 200, description: 'Inventory retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Inventory not found' })
  findByProductId(@Param('productId', ParseUUIDPipe) productId: string) {
    return this.inventoryService.findByProductId(productId);
  }

  @Patch(':productId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update inventory settings (Admin only)' })
  @ApiResponse({ status: 200, description: 'Inventory updated successfully' })
  @ApiResponse({ status: 404, description: 'Inventory not found' })
  update(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() updateInventoryDto: UpdateInventoryDto,
  ) {
    return this.inventoryService.update(productId, updateInventoryDto);
  }

  @Post(':productId/adjust')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Adjust inventory quantity (Admin only)' })
  @ApiResponse({ status: 200, description: 'Inventory adjusted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid adjustment' })
  adjustQuantity(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() adjustmentDto: InventoryAdjustmentDto,
  ) {
    return this.inventoryService.adjustQuantity(productId, adjustmentDto);
  }
}