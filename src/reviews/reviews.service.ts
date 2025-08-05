import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { Review } from './entities/review.entity';

@Injectable()
export class ReviewsService {
  constructor(private databaseService: DatabaseService) {}

  async create(userId: string, createReviewDto: CreateReviewDto): Promise<Review> {
    const knex = this.databaseService.getKnex();
    
    // Check if user already reviewed this product
    const existingReview = await knex('reviews')
      .where('productId', createReviewDto.productId)
      .where('userId', userId)
      .first();
      
    if (existingReview) {
      throw new ConflictException('You have already reviewed this product');
    }

    // Check if product exists
    const product = await knex('products')
      .where('id', createReviewDto.productId)
      .first();
      
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check if user has purchased this product (verified purchase)
    const hasPurchased = await knex('order_items')
      .leftJoin('orders', 'order_items.orderId', 'orders.id')
      .where('orders.userId', userId)
      .where('order_items.productId', createReviewDto.productId)
      .where('orders.status', 'delivered')
      .first();

    const [reviewId] = await knex('reviews').insert({
      ...createReviewDto,
      userId,
      isVerifiedPurchase: !!hasPurchased,
      isApproved: true, // Auto-approve for now
    });

    return this.findOne(reviewId);
  }

  async findByProduct(productId: string): Promise<Review[]> {
    const knex = this.databaseService.getKnex();
    const reviews = await knex('reviews')
      .leftJoin('users', 'reviews.userId', 'users.id')
      .select(
        'reviews.*',
        'users.firstName',
        'users.lastName'
      )
      .where('reviews.productId', productId)
      .where('reviews.isApproved', true)
      .orderBy('reviews.createdAt', 'desc');
      
    return reviews.map(review => new Review(review));
  }

  async findOne(id: string): Promise<Review> {
    const knex = this.databaseService.getKnex();
    const review = await knex('reviews')
      .leftJoin('users', 'reviews.userId', 'users.id')
      .leftJoin('products', 'reviews.productId', 'products.id')
      .select(
        'reviews.*',
        'users.firstName',
        'users.lastName',
        'products.name as productName'
      )
      .where('reviews.id', id)
      .first();
      
    if (!review) {
      throw new NotFoundException('Review not found');
    }
    
    return new Review(review);
  }

  async update(id: string, userId: string, updateReviewDto: UpdateReviewDto): Promise<Review> {
    const knex = this.databaseService.getKnex();
    
    const review = await this.findOne(id);
    
    if (review.userId !== userId) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    await knex('reviews')
      .where('id', id)
      .update({
        ...updateReviewDto,
        updatedAt: new Date(),
      });

    return this.findOne(id);
  }

  async remove(id: string, userId: string, userRole?: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    const review = await this.findOne(id);
    
    if (review.userId !== userId && userRole !== 'admin') {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    await knex('reviews')
      .where('id', id)
      .delete();
  }

  async getProductRatingStats(productId: string): Promise<any> {
    const knex = this.databaseService.getKnex();
    
    const stats = await knex('reviews')
      .where('productId', productId)
      .where('isApproved', true)
      .select(
        knex.raw('AVG(rating) as averageRating'),
        knex.raw('COUNT(*) as totalReviews'),
        knex.raw('COUNT(CASE WHEN rating = 5 THEN 1 END) as fiveStars'),
        knex.raw('COUNT(CASE WHEN rating = 4 THEN 1 END) as fourStars'),
        knex.raw('COUNT(CASE WHEN rating = 3 THEN 1 END) as threeStars'),
        knex.raw('COUNT(CASE WHEN rating = 2 THEN 1 END) as twoStars'),
        knex.raw('COUNT(CASE WHEN rating = 1 THEN 1 END) as oneStar')
      )
      .first();

    return {
      averageRating: parseFloat(stats.averageRating) || 0,
      totalReviews: parseInt(stats.totalReviews) || 0,
      distribution: {
        5: parseInt(stats.fiveStars) || 0,
        4: parseInt(stats.fourStars) || 0,
        3: parseInt(stats.threeStars) || 0,
        2: parseInt(stats.twoStars) || 0,
        1: parseInt(stats.oneStar) || 0,
      },
    };
  }
}