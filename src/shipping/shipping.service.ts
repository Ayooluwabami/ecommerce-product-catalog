import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateShippingMethodDto } from './dto/create-shipping-method.dto';
import { ShippingMethod } from './entities/shipping-method.entity';

@Injectable()
export class ShippingService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(createShippingMethodDto: CreateShippingMethodDto): Promise<ShippingMethod> {
    const [id] = await this.databaseService.knex('shipping_methods')
      .insert({
        ...createShippingMethodDto,
        created_at: new Date(),
        updated_at: new Date(),
      });

    return this.findOne(id);
  }

  async findAll(): Promise<ShippingMethod[]> {
    return this.databaseService.knex('shipping_methods')
      .where('is_active', true)
      .orderBy('name');
  }

  async findOne(id: number): Promise<ShippingMethod> {
    const shippingMethod = await this.databaseService.knex('shipping_methods')
      .where('id', id)
      .first();

    if (!shippingMethod) {
      throw new NotFoundException(`Shipping method with ID ${id} not found`);
    }

    return shippingMethod;
  }

  async calculateShippingCost(methodId: number, weight: number, distance?: number): Promise<number> {
    const method = await this.findOne(methodId);
    
    let cost = method.base_cost;
    
    if (method.cost_per_kg && weight) {
      cost += method.cost_per_kg * weight;
    }
    
    if (method.cost_per_km && distance) {
      cost += method.cost_per_km * distance;
    }
    
    return Math.round(cost * 100) / 100; // Round to 2 decimal places
  }

  async update(id: number, updateData: Partial<CreateShippingMethodDto>): Promise<ShippingMethod> {
    await this.databaseService.knex('shipping_methods')
      .where('id', id)
      .update({
        ...updateData,
        updated_at: new Date(),
      });

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.databaseService.knex('shipping_methods')
      .where('id', id)
      .update({
        is_active: false,
        updated_at: new Date(),
      });

    if (result === 0) {
      throw new NotFoundException(`Shipping method with ID ${id} not found`);
    }
  }
}