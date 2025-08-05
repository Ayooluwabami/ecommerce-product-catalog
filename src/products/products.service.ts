import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CacheService } from '../cache/cache.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { Product } from './entities/product.entity';
import { PaginatedResult } from '../common/interfaces/pagination.interface';
import { calculatePagination, createPaginatedResult, getPaginationParams } from '../common/utils/pagination.util';

@Injectable()
export class ProductsService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly cacheService: CacheService,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const knex = this.databaseService.getKnex();
    
    // Check if SKU already exists
    const existingProduct = await knex('products')
      .where('sku', createProductDto.sku)
      .first();
      
    if (existingProduct) {
      throw new ConflictException('Product with this SKU already exists');
    }

    // Check if slug already exists
    const existingSlug = await knex('products')
      .where('slug', createProductDto.slug)
      .first();
      
    if (existingSlug) {
      throw new ConflictException('Product with this slug already exists');
    }

    // Validate category exists
    const category = await knex('categories')
      .where('id', createProductDto.categoryId)
      .first();
      
    if (!category) {
      throw new BadRequestException('Category not found');
    }

    const productData = {
      ...createProductDto,
      images: createProductDto.images ? JSON.stringify(createProductDto.images) : null,
      attributes: createProductDto.attributes ? JSON.stringify(createProductDto.attributes) : null,
      dimensions: createProductDto.dimensions ? JSON.stringify(createProductDto.dimensions) : null,
    };

    const [productId] = await knex('products').insert(productData);
    
    // Create inventory record
    await knex('inventory').insert({
      productId,
      quantity: 0,
      reservedQuantity: 0,
      lowStockThreshold: 10,
      trackQuantity: true,
      allowBackorders: false,
    });

    return this.findOne(productId);
  }

  async findAll(query: ProductQueryDto): Promise<PaginatedResult<Product>> {
    const knex = this.databaseService.getKnex();
    const { page, limit, offset } = getPaginationParams(query);
    
    let baseQuery = knex('products')
      .leftJoin('categories', 'products.categoryId', 'categories.id')
      .leftJoin('inventory', 'products.id', 'inventory.productId')
      .select(
        'products.*',
        'categories.name as categoryName',
        'inventory.quantity as stockQuantity',
        'inventory.reservedQuantity',
        'inventory.lowStockThreshold'
      );

    // Apply filters
    if (query.search) {
      baseQuery = baseQuery.where(function() {
        this.where('products.name', 'like', `%${query.search}%`)
          .orWhere('products.description', 'like', `%${query.search}%`)
          .orWhere('products.sku', 'like', `%${query.search}%`);
      });
    }

    if (query.categoryId) {
      baseQuery = baseQuery.where('products.categoryId', query.categoryId);
    }

    if (query.minPrice !== undefined) {
      baseQuery = baseQuery.where('products.price', '>=', query.minPrice);
    }

    if (query.maxPrice !== undefined) {
      baseQuery = baseQuery.where('products.price', '<=', query.maxPrice);
    }

    if (query.isActive !== undefined) {
      baseQuery = baseQuery.where('products.isActive', query.isActive);
    }

    if (query.isFeatured !== undefined) {
      baseQuery = baseQuery.where('products.isFeatured', query.isFeatured);
    }

    // Count total items
    const totalResult = await baseQuery.clone().count('products.id as count').first();
    const totalItems = totalResult?.count || 0;

    // Apply sorting
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'desc';
    baseQuery = baseQuery.orderBy(`products.${sortBy}`, sortOrder);

    // Apply pagination
    const products = await baseQuery.limit(limit).offset(offset);
    
    const meta = calculatePagination(query, Number(totalItems));
    
    return createPaginatedResult(
      products.map(product => new Product(product)),
      meta
    );
  }

  async findOne(id: string): Promise<Product> {
    const knex = this.databaseService.getKnex();
    const product = await knex('products')
      .leftJoin('categories', 'products.categoryId', 'categories.id')
      .leftJoin('inventory', 'products.id', 'inventory.productId')
      .select(
        'products.*',
        'categories.name as categoryName',
        'inventory.quantity as stockQuantity',
        'inventory.reservedQuantity',
        'inventory.lowStockThreshold'
      )
      .where('products.id', id)
      .first();
      
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    
    return new Product(product);
  }

  async findBySlug(slug: string): Promise<Product> {
    const knex = this.databaseService.getKnex();
    const product = await knex('products')
      .leftJoin('categories', 'products.categoryId', 'categories.id')
      .leftJoin('inventory', 'products.id', 'inventory.productId')
      .select(
        'products.*',
        'categories.name as categoryName',
        'inventory.quantity as stockQuantity',
        'inventory.reservedQuantity',
        'inventory.lowStockThreshold'
      )
      .where('products.slug', slug)
      .where('products.isActive', true)
      .first();
      
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    
    return new Product(product);
  }

  async findBySku(sku: string): Promise<Product> {
    const knex = this.databaseService.getKnex();
    const product = await knex('products')
      .where('sku', sku)
      .first();
      
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    
    return new Product(product);
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const knex = this.databaseService.getKnex();
    
    const product = await this.findOne(id);
    
    // Check for SKU conflicts if SKU is being updated
    if (updateProductDto.sku && updateProductDto.sku !== product.sku) {
      const existingProduct = await knex('products')
        .where('sku', updateProductDto.sku)
        .whereNot('id', id)
        .first();
        
      if (existingProduct) {
        throw new ConflictException('Product with this SKU already exists');
      }
    }

    // Check for slug conflicts if slug is being updated
    if (updateProductDto.slug && updateProductDto.slug !== product.slug) {
      const existingSlug = await knex('products')
        .where('slug', updateProductDto.slug)
        .whereNot('id', id)
        .first();
        
      if (existingSlug) {
        throw new ConflictException('Product with this slug already exists');
      }
    }

    // Validate category exists if being updated
    if (updateProductDto.categoryId) {
      const category = await knex('categories')
        .where('id', updateProductDto.categoryId)
        .first();
        
      if (!category) {
        throw new BadRequestException('Category not found');
      }
    }

    const updateData = {
      ...updateProductDto,
      images: updateProductDto.images ? JSON.stringify(updateProductDto.images) : undefined,
      attributes: updateProductDto.attributes ? JSON.stringify(updateProductDto.attributes) : undefined,
      dimensions: updateProductDto.dimensions ? JSON.stringify(updateProductDto.dimensions) : undefined,
      updatedAt: new Date(),
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    await knex('products')
      .where('id', id)
      .update(updateData);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    const product = await this.findOne(id);
    
    // Check if product has orders
    const ordersCount = await knex('order_items')
      .where('productId', id)
      .count('id as count')
      .first();
      
    if (ordersCount && ordersCount.count > 0) {
      throw new BadRequestException('Cannot delete product with existing orders');
    }

    // Delete inventory record first
    await knex('inventory')
      .where('productId', id)
      .delete();

    // Delete product
    await knex('products')
      .where('id', id)
      .delete();
  }

  async findFeatured(limit = 10): Promise<Product[]> {
    const knex = this.databaseService.getKnex();
    const products = await knex('products')
      .leftJoin('categories', 'products.categoryId', 'categories.id')
      .leftJoin('inventory', 'products.id', 'inventory.productId')
      .select(
        'products.*',
        'categories.name as categoryName',
        'inventory.quantity as stockQuantity'
      )
      .where('products.isFeatured', true)
      .where('products.isActive', true)
      .orderBy('products.createdAt', 'desc')
      .limit(limit);
      
    return products.map(product => new Product(product));
  }
}