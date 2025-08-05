import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AnalyticsService {
  constructor(private databaseService: DatabaseService) {}

  async getDashboardStats() {
    const knex = this.databaseService.getKnex();

    const [
      totalProducts,
      totalCategories,
      totalOrders,
      totalUsers,
      lowStockItems,
      recentOrders,
      topProducts,
      salesByStatus,
    ] = await Promise.all([
      knex('products').count('id as count').first(),
      knex('categories').count('id as count').first(),
      knex('orders').count('id as count').first(),
      knex('users').count('id as count').first(),
      knex('inventory')
        .leftJoin('products', 'inventory.productId', 'products.id')
        .select('products.name', 'inventory.quantity', 'inventory.lowStockThreshold')
        .where('inventory.trackQuantity', true)
        .whereRaw('inventory.quantity <= inventory.lowStockThreshold')
        .limit(10),
      knex('orders')
        .select('id', 'orderNumber', 'status', 'totalAmount', 'createdAt')
        .orderBy('createdAt', 'desc')
        .limit(10),
      knex('order_items')
        .leftJoin('products', 'order_items.productId', 'products.id')
        .select('products.name')
        .sum('order_items.quantity as totalSold')
        .groupBy('products.id', 'products.name')
        .orderBy('totalSold', 'desc')
        .limit(10),
      knex('orders')
        .select('status')
        .count('id as count')
        .sum('totalAmount as totalValue')
        .groupBy('status'),
    ]);

    return {
      overview: {
        totalProducts: totalProducts?.count || 0,
        totalCategories: totalCategories?.count || 0,
        totalOrders: totalOrders?.count || 0,
        totalUsers: totalUsers?.count || 0,
      },
      lowStockItems,
      recentOrders,
      topProducts,
      salesByStatus,
    };
  }

  async getSalesAnalytics(startDate?: string, endDate?: string) {
    const knex = this.databaseService.getKnex();
    
    let query = knex('orders')
      .select(
        knex.raw('DATE(createdAt) as date'),
        knex.raw('COUNT(*) as orderCount'),
        knex.raw('SUM(totalAmount) as totalSales'),
        knex.raw('AVG(totalAmount) as averageOrderValue')
      )
      .groupBy(knex.raw('DATE(createdAt)'))
      .orderBy('date', 'desc');

    if (startDate) {
      query = query.where('createdAt', '>=', startDate);
    }
    if (endDate) {
      query = query.where('createdAt', '<=', endDate);
    }

    return query.limit(30);
  }

  async getProductAnalytics() {
    const knex = this.databaseService.getKnex();

    const [
      productsByCategory,
      inventoryStatus,
      priceDistribution,
    ] = await Promise.all([
      knex('products')
        .leftJoin('categories', 'products.categoryId', 'categories.id')
        .select('categories.name as categoryName')
        .count('products.id as productCount')
        .groupBy('categories.id', 'categories.name')
        .orderBy('productCount', 'desc'),
      knex('inventory')
        .select(
          knex.raw('SUM(CASE WHEN quantity > lowStockThreshold THEN 1 ELSE 0 END) as inStock'),
          knex.raw('SUM(CASE WHEN quantity <= lowStockThreshold AND quantity > 0 THEN 1 ELSE 0 END) as lowStock'),
          knex.raw('SUM(CASE WHEN quantity = 0 THEN 1 ELSE 0 END) as outOfStock')
        )
        .first(),
      knex('products')
        .select(
          knex.raw('COUNT(CASE WHEN price < 50 THEN 1 END) as under50'),
          knex.raw('COUNT(CASE WHEN price BETWEEN 50 AND 200 THEN 1 END) as between50And200'),
          knex.raw('COUNT(CASE WHEN price BETWEEN 200 AND 500 THEN 1 END) as between200And500'),
          knex.raw('COUNT(CASE WHEN price > 500 THEN 1 END) as over500')
        )
        .first(),
    ]);

    return {
      productsByCategory,
      inventoryStatus,
      priceDistribution,
    };
  }
}