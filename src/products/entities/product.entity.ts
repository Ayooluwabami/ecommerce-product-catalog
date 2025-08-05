export class Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  sku: string;
  price: number;
  comparePrice?: number;
  cost?: number;
  categoryId: string;
  images?: string[];
  attributes?: Record<string, any>;
  isActive: boolean;
  isFeatured: boolean;
  weight?: number;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  category?: any;
  inventory?: any;

  constructor(partial: Partial<Product>) {
    Object.assign(this, partial);
    
    // Parse JSON fields if they're strings
    if (typeof this.images === 'string') {
      this.images = JSON.parse(this.images);
    }
    if (typeof this.attributes === 'string') {
      this.attributes = JSON.parse(this.attributes);
    }
    if (typeof this.dimensions === 'string') {
      this.dimensions = JSON.parse(this.dimensions);
    }
  }
}