import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { InventoryAdjustmentDto, AdjustmentType } from './dto/inventory-adjustment.dto';
import { Inventory } from './entities/inventory.entity';

@Injectable()
export class InventoryService {
  constructor(private databaseService: DatabaseService) {}

  async findAll(): Promise<Inventory[]> {
    const knex = this.databaseService.getKnex();
    const inventory = await knex('inventory')
      .leftJoin('products', 'inventory.productId', 'products.id')
      .select(
        'inventory.*',
        'products.name as productName',
        'products.sku as productSku'
      )
      .orderBy('inventory.updatedAt', 'desc');
      
    return inventory.map(item => new Inventory(item));
  }

  async findByProductId(productId: string): Promise<Inventory> {
    const knex = this.databaseService.getKnex();
    const inventory = await knex('inventory')
      .leftJoin('products', 'inventory.productId', 'products.id')
      .select(
        'inventory.*',
        'products.name as productName',
        'products.sku as productSku'
      )
      .where('inventory.productId', productId)
      .first();
      
    if (!inventory) {
      throw new NotFoundException('Inventory record not found');
    }
    
    return new Inventory(inventory);
  }

  async findLowStock(): Promise<Inventory[]> {
    const knex = this.databaseService.getKnex();
    const inventory = await knex('inventory')
      .leftJoin('products', 'inventory.productId', 'products.id')
      .select(
        'inventory.*',
        'products.name as productName',
        'products.sku as productSku'
      )
      .where('inventory.trackQuantity', true)
      .whereRaw('(inventory.quantity - inventory.reservedQuantity) <= inventory.lowStockThreshold')
      .orderBy('inventory.quantity', 'asc');
      
    return inventory.map(item => new Inventory(item));
  }

  async update(productId: string, updateInventoryDto: UpdateInventoryDto): Promise<Inventory> {
    const knex = this.databaseService.getKnex();
    
    const inventory = await this.findByProductId(productId);
    
    await knex('inventory')
      .where('productId', productId)
      .update({
        ...updateInventoryDto,
        updatedAt: new Date(),
      });

    return this.findByProductId(productId);
  }

  async adjustQuantity(productId: string, adjustmentDto: InventoryAdjustmentDto): Promise<Inventory> {
    const knex = this.databaseService.getKnex();
    
    const inventory = await this.findByProductId(productId);
    
    let newQuantity: number;
    
    switch (adjustmentDto.type) {
      case AdjustmentType.INCREASE:
        newQuantity = inventory.quantity + adjustmentDto.quantity;
        break;
      case AdjustmentType.DECREASE:
        newQuantity = inventory.quantity - adjustmentDto.quantity;
        if (newQuantity < 0) {
          throw new BadRequestException('Quantity cannot be negative');
        }
        break;
      case AdjustmentType.SET:
        newQuantity = adjustmentDto.quantity;
        if (newQuantity < 0) {
          throw new BadRequestException('Quantity cannot be negative');
        }
        break;
      default:
        throw new BadRequestException('Invalid adjustment type');
    }

    await knex('inventory')
      .where('productId', productId)
      .update({
        quantity: newQuantity,
        updatedAt: new Date(),
      });

    return this.findByProductId(productId);
  }

  async reserveStock(productId: string, quantity: number): Promise<boolean> {
    const knex = this.databaseService.getKnex();
    
    const inventory = await this.findByProductId(productId);
    
    if (inventory.trackQuantity && inventory.availableQuantity < quantity) {
      if (!inventory.allowBackorders) {
        throw new BadRequestException('Insufficient stock available');
      }
    }

    await knex('inventory')
      .where('productId', productId)
      .update({
        reservedQuantity: inventory.reservedQuantity + quantity,
        updatedAt: new Date(),
      });

    return true;
  }

  async releaseStock(productId: string, quantity: number): Promise<boolean> {
    const knex = this.databaseService.getKnex();
    
    const inventory = await this.findByProductId(productId);
    
    if (inventory.reservedQuantity < quantity) {
      throw new BadRequestException('Cannot release more stock than reserved');
    }

    await knex('inventory')
      .where('productId', productId)
      .update({
        reservedQuantity: inventory.reservedQuantity - quantity,
        updatedAt: new Date(),
      });

    return true;
  }

  async fulfillStock(productId: string, quantity: number): Promise<boolean> {
    const knex = this.databaseService.getKnex();
    
    const inventory = await this.findByProductId(productId);
    
    if (inventory.reservedQuantity < quantity) {
      throw new BadRequestException('Cannot fulfill more stock than reserved');
    }

    if (inventory.trackQuantity && inventory.quantity < quantity) {
      throw new BadRequestException('Insufficient stock to fulfill');
    }

    await knex('inventory')
      .where('productId', productId)
      .update({
        quantity: inventory.trackQuantity ? inventory.quantity - quantity : inventory.quantity,
        reservedQuantity: inventory.reservedQuantity - quantity,
        updatedAt: new Date(),
      });

    return true;
  }
}