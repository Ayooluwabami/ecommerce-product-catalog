import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Notification, NotificationType } from './entities/notification.entity';

@Injectable()
export class NotificationsService {
  constructor(private databaseService: DatabaseService) {}

  async create(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    data?: any,
  ): Promise<Notification> {
    const knex = this.databaseService.getKnex();
    
    const [notificationId] = await knex('notifications').insert({
      userId,
      type,
      title,
      message,
      data: data ? JSON.stringify(data) : null,
      isRead: false,
    });

    return this.findOne(notificationId);
  }

  async findUserNotifications(userId: string, unreadOnly = false): Promise<Notification[]> {
    const knex = this.databaseService.getKnex();
    
    let query = knex('notifications')
      .where('userId', userId)
      .orderBy('createdAt', 'desc');
      
    if (unreadOnly) {
      query = query.where('isRead', false);
    }
    
    const notifications = await query.limit(50);
    return notifications.map(notification => new Notification(notification));
  }

  async findOne(id: string): Promise<Notification> {
    const knex = this.databaseService.getKnex();
    const notification = await knex('notifications')
      .where('id', id)
      .first();
      
    if (!notification) {
      throw new Error('Notification not found');
    }
    
    return new Notification(notification);
  }

  async markAsRead(id: string, userId: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    await knex('notifications')
      .where('id', id)
      .where('userId', userId)
      .update({
        isRead: true,
        updatedAt: new Date(),
      });
  }

  async markAllAsRead(userId: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    await knex('notifications')
      .where('userId', userId)
      .where('isRead', false)
      .update({
        isRead: true,
        updatedAt: new Date(),
      });
  }

  async getUnreadCount(userId: string): Promise<number> {
    const knex = this.databaseService.getKnex();
    
    const result = await knex('notifications')
      .where('userId', userId)
      .where('isRead', false)
      .count('id as count')
      .first();
      
    return result?.count || 0;
  }

  // Helper methods for creating specific notifications
  async notifyOrderConfirmed(userId: string, orderNumber: string): Promise<void> {
    await this.create(
      userId,
      NotificationType.ORDER_CONFIRMED,
      'Order Confirmed',
      `Your order ${orderNumber} has been confirmed and is being processed.`,
      { orderNumber }
    );
  }

  async notifyOrderShipped(userId: string, orderNumber: string, trackingNumber?: string): Promise<void> {
    await this.create(
      userId,
      NotificationType.ORDER_SHIPPED,
      'Order Shipped',
      `Your order ${orderNumber} has been shipped${trackingNumber ? ` with tracking number ${trackingNumber}` : ''}.`,
      { orderNumber, trackingNumber }
    );
  }

  async notifyLowStock(adminUserId: string, productName: string, quantity: number): Promise<void> {
    await this.create(
      adminUserId,
      NotificationType.LOW_STOCK,
      'Low Stock Alert',
      `Product "${productName}" is running low on stock (${quantity} remaining).`,
      { productName, quantity }
    );
  }
}