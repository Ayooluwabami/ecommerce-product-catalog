export enum CouponType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

export class Coupon {
  id: string;
  code: string;
  name: string;
  description?: string;
  type: CouponType;
  value: number;
  minimumAmount?: number;
  maximumDiscount?: number;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
  startsAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<Coupon>) {
    Object.assign(this, partial);
  }

  get isValid(): boolean {
    if (!this.isActive) return false;
    
    const now = new Date();
    if (this.startsAt && now < this.startsAt) return false;
    if (this.expiresAt && now > this.expiresAt) return false;
    if (this.usageLimit && this.usedCount >= this.usageLimit) return false;
    
    return true;
  }

  calculateDiscount(orderAmount: number): number {
    if (!this.isValid) return 0;
    if (this.minimumAmount && orderAmount < this.minimumAmount) return 0;

    let discount = 0;
    
    if (this.type === CouponType.PERCENTAGE) {
      discount = (orderAmount * this.value) / 100;
    } else {
      discount = this.value;
    }

    if (this.maximumDiscount && discount > this.maximumDiscount) {
      discount = this.maximumDiscount;
    }

    return Math.min(discount, orderAmount);
  }
}