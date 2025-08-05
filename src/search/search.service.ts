import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Product } from '../products/entities/product.entity';
import { PaginatedResult } from '../common/interfaces/pagination.interface';
import { calculatePagination, createPaginatedResult, getPaginationParams } from '../common/utils/pagination.util';

export interface SearchQuery {
  q: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

@Injectable()
export class SearchService {
  constructor(private databaseService: DatabaseService) {}

  async searchProducts(query: SearchQuery): Promise<PaginatedResult<Product>> {
    const knex = this.databaseService.getKnex();
    const { page, limit, offset } = getPaginationParams(query);

    let baseQuery = knex('products')
      .leftJoin('categories', 'products.categoryId', 'categories.id')
      .leftJoin('inventory', 'products.id', 'inventory.productId')
      .select(
        'products.*',
        'categories.name as categoryName',
        'inventory.quantity as stockQuantity'
      )
      .where('products.isActive', true);

    // Full-text search
    if (query.q) {
      baseQuery = baseQuery.where(function() {
        this.where('products.name', 'like', `%${query.q}%`)
          .orWhere('products.description', 'like', `%${query.q}%`)
          .orWhere('products.sku', 'like', `%${query.q}%`)
          .orWhere('categories.name', 'like', `%${query.q}%`);
      });
    }

    // Category filter
    if (query.category) {
      baseQuery = baseQuery.where('categories.slug', query.category);
    }

    // Price filters
    if (query.minPrice !== undefined) {
      baseQuery = baseQuery.where('products.price', '>=', query.minPrice);
    }
    if (query.maxPrice !== undefined) {
      baseQuery = baseQuery.where('products.price', '<=', query.maxPrice);
    }

    // Count total items
    const totalResult = await baseQuery.clone().count('products.id as count').first();
    const totalItems = totalResult?.count || 0;

    // Apply sorting
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'desc';
    
    if (sortBy === 'relevance' && query.q) {
      // Simple relevance scoring based on name match
      baseQuery = baseQuery.orderByRaw(`
        CASE 
          WHEN products.name LIKE ? THEN 1
          WHEN products.description LIKE ? THEN 2
          ELSE 3
        END
      `, [`%${query.q}%`, `%${query.q}%`]);
    } else {
      baseQuery = baseQuery.orderBy(`products.${sortBy}`, sortOrder);
    }

    // Apply pagination
    const products = await baseQuery.limit(limit).offset(offset);
    
    const meta = calculatePagination(query, Number(totalItems));
    
    return createPaginatedResult(
      products.map(product => new Product(product)),
      meta
    );
  }

  async getSearchSuggestions(query: string, limit = 10): Promise<string[]> {
    const knex = this.databaseService.getKnex();

    const suggestions = await knex('products')
      .select('name')
      .where('name', 'like', `%${query}%`)
      .where('isActive', true)
      .limit(limit);

    return suggestions.map(item => item.name);
  }

  async getPopularSearchTerms(limit = 10): Promise<any[]> {
    // This would typically be implemented with a search_logs table
    // For now, return popular product names
    const knex = this.databaseService.getKnex();

    return knex('order_items')
      .leftJoin('products', 'order_items.productId', 'products.id')
      .select('products.name')
      .count('order_items.id as searchCount')
      .groupBy('products.id', 'products.name')
      .orderBy('searchCount', 'desc')
      .limit(limit);
  }
}