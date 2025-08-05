export enum NotificationType {
  ORDER_CONFIRMED = 'order_confirmed',
  ORDER_SHIPPED = 'order_shipped',
  ORDER_DELIVERED = 'order_delivered',
  LOW_STOCK = 'low_stock',
  NEW_REVIEW = 'new_review',
  PRICE_DROP = 'price_drop',
}

export class Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<Notification>) {
    Object.assign(this, partial);
    
    if (typeof this.data === 'string') {
      this.data = JSON.parse(this.data);
    }
  }
}