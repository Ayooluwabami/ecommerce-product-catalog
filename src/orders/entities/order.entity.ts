export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export class Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  totalAmount: number;
  shippingAddress: any;
  billingAddress?: any;
  notes?: string;
  confirmedAt?: Date;
  shippedAt?: Date;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  user?: any;
  orderItems?: OrderItem[];

  constructor(partial: Partial<Order>) {
    Object.assign(this, partial);
    
    // Parse JSON fields if they're strings
    if (typeof this.shippingAddress === 'string') {
      this.shippingAddress = JSON.parse(this.shippingAddress);
    }
    if (typeof this.billingAddress === 'string') {
      this.billingAddress = JSON.parse(this.billingAddress);
    }
  }
}

export class OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productSku: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  productSnapshot?: any;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  product?: any;

  constructor(partial: Partial<OrderItem>) {
    Object.assign(this, partial);
    
    // Parse JSON fields if they're strings
    if (typeof this.productSnapshot === 'string') {
      this.productSnapshot = JSON.parse(this.productSnapshot);
    }
  }
}