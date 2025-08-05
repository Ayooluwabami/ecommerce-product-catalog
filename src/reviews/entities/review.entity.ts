export class Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title?: string;
  comment?: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  product?: any;
  user?: any;

  constructor(partial: Partial<Review>) {
    Object.assign(this, partial);
  }
}