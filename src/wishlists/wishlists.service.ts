import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Wishlist } from './entities/wishlist.entity';

@Injectable()
export class WishlistsService {
  constructor(private databaseService: DatabaseService) {}

  async addToWishlist(userId: string, productId: string): Promise<Wishlist> {
    const knex = this.databaseService.getKnex();
    
    // Check if product exists
    const product = await knex('products')
      .where('id', productId)
      .where('isActive', true)
      .first();
      
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check if already in wishlist
    const existing = await knex('wishlists')
      .where('userId', userId)
      .where('productId', productId)
      .first();
      
    if (existing) {
      throw new ConflictException('Product already in wishlist');
    }

    const [wishlistId] = await knex('wishlists').insert({
      userId,
      productId,
    });

    return this.findOne(wishlistId);
  }

  async getUserWishlist(userId: string): Promise<Wishlist[]> {
    const knex = this.databaseService.getKnex();
    const wishlistItems = await knex('wishlists')
      .leftJoin('products', 'wishlists.productId', 'products.id')
      .leftJoin('categories', 'products.categoryId', 'categories.id')
      .leftJoin('inventory', 'products.id', 'inventory.productId')
      .select(
        'wishlists.*',
        'products.name as productName',
        'products.slug as productSlug',
        'products.price as productPrice',
        'products.images as productImages',
        'categories.name as categoryName',
        'inventory.quantity as stockQuantity'
      )
      .where('wishlists.userId', userId)
      .where('products.isActive', true)
      .orderBy('wishlists.createdAt', 'desc');
      
    return wishlistItems.map(item => new Wishlist(item));
  }

  async findOne(id: string): Promise<Wishlist> {
    const knex = this.databaseService.getKnex();
    const wishlistItem = await knex('wishlists')
      .leftJoin('products', 'wishlists.productId', 'products.id')
      .select(
        'wishlists.*',
        'products.name as productName',
        'products.price as productPrice'
      )
      .where('wishlists.id', id)
      .first();
      
    if (!wishlistItem) {
      throw new NotFoundException('Wishlist item not found');
    }
    
    return new Wishlist(wishlistItem);
  }

  async removeFromWishlist(userId: string, productId: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    const deleted = await knex('wishlists')
      .where('userId', userId)
      .where('productId', productId)
      .delete();
      
    if (!deleted) {
      throw new NotFoundException('Product not found in wishlist');
    }
  }

  async clearWishlist(userId: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    await knex('wishlists')
      .where('userId', userId)
      .delete();
  }

  async isInWishlist(userId: string, productId: string): Promise<boolean> {
    const knex = this.databaseService.getKnex();
    
    const item = await knex('wishlists')
      .where('userId', userId)
      .where('productId', productId)
      .first();
      
    return !!item;
  }
}