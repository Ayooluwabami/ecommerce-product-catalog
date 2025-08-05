import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { ValidateCouponDto } from './dto/validate-coupon.dto';
import { Coupon } from './entities/coupon.entity';

@Injectable()
export class CouponsService {
  constructor(private databaseService: DatabaseService) {}

  async create(createCouponDto: CreateCouponDto): Promise<Coupon> {
    const knex = this.databaseService.getKnex();
    
    // Check if coupon code already exists
    const existingCoupon = await knex('coupons')
      .where('code', createCouponDto.code.toUpperCase())
      .first();
      
    if (existingCoupon) {
      throw new ConflictException('Coupon code already exists');
    }

    const couponData = {
      ...createCouponDto,
      code: createCouponDto.code.toUpperCase(),
      startsAt: createCouponDto.startsAt ? new Date(createCouponDto.startsAt) : null,
      expiresAt: createCouponDto.expiresAt ? new Date(createCouponDto.expiresAt) : null,
    };

    const [couponId] = await knex('coupons').insert(couponData);
    return this.findOne(couponId);
  }

  async findAll(): Promise<Coupon[]> {
    const knex = this.databaseService.getKnex();
    const coupons = await knex('coupons')
      .select('*')
      .orderBy('createdAt', 'desc');
      
    return coupons.map(coupon => new Coupon(coupon));
  }

  async findOne(id: string): Promise<Coupon> {
    const knex = this.databaseService.getKnex();
    const coupon = await knex('coupons')
      .where('id', id)
      .first();
      
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }
    
    return new Coupon(coupon);
  }

  async findByCode(code: string): Promise<Coupon> {
    const knex = this.databaseService.getKnex();
    const coupon = await knex('coupons')
      .where('code', code.toUpperCase())
      .first();
      
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }
    
    return new Coupon(coupon);
  }

  async validateCoupon(validateCouponDto: ValidateCouponDto): Promise<any> {
    const coupon = await this.findByCode(validateCouponDto.code);
    
    if (!coupon.isValid) {
      throw new BadRequestException('Coupon is not valid or has expired');
    }

    const discount = coupon.calculateDiscount(validateCouponDto.orderAmount);
    
    return {
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        name: coupon.name,
        type: coupon.type,
        value: coupon.value,
      },
      discount,
      finalAmount: validateCouponDto.orderAmount - discount,
    };
  }

  async update(id: string, updateCouponDto: UpdateCouponDto): Promise<Coupon> {
    const knex = this.databaseService.getKnex();
    
    const coupon = await this.findOne(id);
    
    // Check for code conflicts if code is being updated
    if (updateCouponDto.code && updateCouponDto.code.toUpperCase() !== coupon.code) {
      const existingCoupon = await knex('coupons')
        .where('code', updateCouponDto.code.toUpperCase())
        .whereNot('id', id)
        .first();
        
      if (existingCoupon) {
        throw new ConflictException('Coupon code already exists');
      }
    }

    const updateData = {
      ...updateCouponDto,
      code: updateCouponDto.code ? updateCouponDto.code.toUpperCase() : undefined,
      startsAt: updateCouponDto.startsAt ? new Date(updateCouponDto.startsAt) : undefined,
      expiresAt: updateCouponDto.expiresAt ? new Date(updateCouponDto.expiresAt) : undefined,
      updatedAt: new Date(),
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    await knex('coupons')
      .where('id', id)
      .update(updateData);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    const coupon = await this.findOne(id);
    
    // Check if coupon has been used in orders
    const ordersCount = await knex('orders')
      .where('couponId', id)
      .count('id as count')
      .first();
      
    if (ordersCount && ordersCount.count > 0) {
      throw new BadRequestException('Cannot delete coupon that has been used in orders');
    }

    await knex('coupons')
      .where('id', id)
      .delete();
  }

  async incrementUsage(couponId: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    await knex('coupons')
      .where('id', couponId)
      .increment('usedCount', 1);
  }
}