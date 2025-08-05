import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(private databaseService: DatabaseService) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const knex = this.databaseService.getKnex();
    
    // Check if slug already exists
    const existingCategory = await knex('categories')
      .where('slug', createCategoryDto.slug)
      .first();
      
    if (existingCategory) {
      throw new ConflictException('Category with this slug already exists');
    }

    // Validate parent category exists if provided
    if (createCategoryDto.parentId) {
      const parentCategory = await knex('categories')
        .where('id', createCategoryDto.parentId)
        .first();
        
      if (!parentCategory) {
        throw new BadRequestException('Parent category not found');
      }
    }

    const [categoryId] = await knex('categories').insert(createCategoryDto);
    return this.findOne(categoryId);
  }

  async findAll(includeInactive = false): Promise<Category[]> {
    const knex = this.databaseService.getKnex();
    let query = knex('categories')
      .select('*')
      .orderBy('sortOrder', 'asc')
      .orderBy('name', 'asc');
      
    if (!includeInactive) {
      query = query.where('isActive', true);
    }
    
    const categories = await query;
    return categories.map(category => new Category(category));
  }

  async findOne(id: string): Promise<Category> {
    const knex = this.databaseService.getKnex();
    const category = await knex('categories')
      .where('id', id)
      .first();
      
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    
    return new Category(category);
  }

  async findBySlug(slug: string): Promise<Category> {
    const knex = this.databaseService.getKnex();
    const category = await knex('categories')
      .where('slug', slug)
      .where('isActive', true)
      .first();
      
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    
    return new Category(category);
  }

  async findWithChildren(id: string): Promise<Category> {
    const knex = this.databaseService.getKnex();
    
    const category = await this.findOne(id);
    
    const children = await knex('categories')
      .where('parentId', id)
      .where('isActive', true)
      .orderBy('sortOrder', 'asc')
      .orderBy('name', 'asc');
      
    category.children = children.map(child => new Category(child));
    
    return category;
  }

  async findRootCategories(): Promise<Category[]> {
    const knex = this.databaseService.getKnex();
    const categories = await knex('categories')
      .whereNull('parentId')
      .where('isActive', true)
      .orderBy('sortOrder', 'asc')
      .orderBy('name', 'asc');
      
    return categories.map(category => new Category(category));
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const knex = this.databaseService.getKnex();
    
    const category = await this.findOne(id);
    
    // Check for slug conflicts if slug is being updated
    if (updateCategoryDto.slug && updateCategoryDto.slug !== category.slug) {
      const existingCategory = await knex('categories')
        .where('slug', updateCategoryDto.slug)
        .whereNot('id', id)
        .first();
        
      if (existingCategory) {
        throw new ConflictException('Category with this slug already exists');
      }
    }

    // Validate parent category if being updated
    if (updateCategoryDto.parentId) {
      if (updateCategoryDto.parentId === id) {
        throw new BadRequestException('Category cannot be its own parent');
      }
      
      const parentCategory = await knex('categories')
        .where('id', updateCategoryDto.parentId)
        .first();
        
      if (!parentCategory) {
        throw new BadRequestException('Parent category not found');
      }
    }

    await knex('categories')
      .where('id', id)
      .update({
        ...updateCategoryDto,
        updatedAt: new Date(),
      });

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    const category = await this.findOne(id);
    
    // Check if category has children
    const childrenCount = await knex('categories')
      .where('parentId', id)
      .count('id as count')
      .first();
      
    if (childrenCount && childrenCount.count > 0) {
      throw new BadRequestException('Cannot delete category with children');
    }
    
    // Check if category has products
    const productsCount = await knex('products')
      .where('categoryId', id)
      .count('id as count')
      .first();
      
    if (productsCount && productsCount.count > 0) {
      throw new BadRequestException('Cannot delete category with products');
    }

    await knex('categories')
      .where('id', id)
      .delete();
  }
}