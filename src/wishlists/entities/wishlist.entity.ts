export class Wishlist {
  id: string;
  userId: string;
  productId: string;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  product?: any;
  user?: any;

  constructor(partial: Partial<Wishlist>) {
    Object.assign(this, partial);
  }
}