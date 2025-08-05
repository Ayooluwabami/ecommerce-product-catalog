export class Inventory {
  id: string;
  productId: string;
  quantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
  trackQuantity: boolean;
  allowBackorders: boolean;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  product?: any;

  constructor(partial: Partial<Inventory>) {
    Object.assign(this, partial);
  }

  get availableQuantity(): number {
    return this.quantity - this.reservedQuantity;
  }

  get isLowStock(): boolean {
    return this.trackQuantity && this.availableQuantity <= this.lowStockThreshold;
  }

  get isOutOfStock(): boolean {
    return this.trackQuantity && this.availableQuantity <= 0;
  }
}