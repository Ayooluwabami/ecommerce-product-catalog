import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing entries
  await knex('inventory').del();
  await knex('products').del();

  // Get category IDs
  const categories = await knex('categories').select('id', 'slug');
  const electronicsCategory = categories.find(c => c.slug === 'electronics');
  const smartphonesCategory = categories.find(c => c.slug === 'smartphones');
  const laptopsCategory = categories.find(c => c.slug === 'laptops');
  const clothingCategory = categories.find(c => c.slug === 'clothing');
  const booksCategory = categories.find(c => c.slug === 'books');

  // Insert sample products
  const products = [
    {
      id: knex.raw('(UUID())'),
      name: 'iPhone 15 Pro',
      slug: 'iphone-15-pro',
      description: 'The latest iPhone with advanced pro features, A17 Pro chip, and titanium design.',
      shortDescription: 'Latest iPhone with pro camera system',
      sku: 'IPH15PRO-128-TIT',
      price: 999.99,
      comparePrice: 1099.99,
      cost: 650.00,
      categoryId: smartphonesCategory?.id || electronicsCategory?.id,
      images: JSON.stringify([
        'https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg',
        'https://images.pexels.com/photos/1092644/pexels-photo-1092644.jpeg'
      ]),
      attributes: JSON.stringify({
        color: 'Natural Titanium',
        storage: '128GB',
        display: '6.1-inch Super Retina XDR',
        camera: '48MP Main + 12MP Ultra Wide + 12MP Telephoto'
      }),
      isActive: true,
      isFeatured: true,
      weight: 187,
      dimensions: JSON.stringify({ length: 14.67, width: 7.09, height: 0.83 }),
    },
    {
      id: knex.raw('(UUID())'),
      name: 'MacBook Pro 14-inch',
      slug: 'macbook-pro-14-inch',
      description: 'Powerful MacBook Pro with M3 chip, perfect for professionals and creators.',
      shortDescription: 'Professional laptop with M3 chip',
      sku: 'MBP14-M3-512-SG',
      price: 1999.99,
      comparePrice: 2199.99,
      cost: 1200.00,
      categoryId: laptopsCategory?.id || electronicsCategory?.id,
      images: JSON.stringify([
        'https://images.pexels.com/photos/18105/pexels-photo.jpg',
        'https://images.pexels.com/photos/1029757/pexels-photo-1029757.jpeg'
      ]),
      attributes: JSON.stringify({
        processor: 'Apple M3',
        memory: '16GB',
        storage: '512GB SSD',
        display: '14.2-inch Liquid Retina XDR',
        color: 'Space Gray'
      }),
      isActive: true,
      isFeatured: true,
      weight: 1600,
      dimensions: JSON.stringify({ length: 31.26, width: 22.12, height: 1.55 }),
    },
    {
      id: knex.raw('(UUID())'),
      name: 'Premium Cotton T-Shirt',
      slug: 'premium-cotton-t-shirt',
      description: 'High-quality 100% organic cotton t-shirt with comfortable fit.',
      shortDescription: 'Comfortable organic cotton tee',
      sku: 'TSHIRT-COT-BLK-L',
      price: 29.99,
      comparePrice: 39.99,
      cost: 12.00,
      categoryId: clothingCategory?.id,
      images: JSON.stringify([
        'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg',
        'https://images.pexels.com/photos/1020585/pexels-photo-1020585.jpeg'
      ]),
      attributes: JSON.stringify({
        material: '100% Organic Cotton',
        fit: 'Regular',
        color: 'Black',
        size: 'Large',
        care: 'Machine wash cold'
      }),
      isActive: true,
      isFeatured: false,
      weight: 200,
      dimensions: JSON.stringify({ length: 70, width: 50, height: 1 }),
    },
    {
      id: knex.raw('(UUID())'),
      name: 'The Complete Guide to Web Development',
      slug: 'complete-guide-web-development',
      description: 'Comprehensive guide covering modern web development technologies and best practices.',
      shortDescription: 'Complete web development guide',
      sku: 'BOOK-WEB-DEV-2024',
      price: 49.99,
      comparePrice: 59.99,
      cost: 15.00,
      categoryId: booksCategory?.id,
      images: JSON.stringify([
        'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg',
        'https://images.pexels.com/photos/1029141/pexels-photo-1029141.jpeg'
      ]),
      attributes: JSON.stringify({
        author: 'Tech Expert',
        pages: 450,
        publisher: 'Tech Books Publishing',
        language: 'English',
        format: 'Paperback',
        isbn: '978-1234567890'
      }),
      isActive: true,
      isFeatured: false,
      weight: 600,
      dimensions: JSON.stringify({ length: 23, width: 15, height: 3 }),
    },
    {
      id: knex.raw('(UUID())'),
      name: 'Wireless Bluetooth Headphones',
      slug: 'wireless-bluetooth-headphones',
      description: 'High-quality wireless headphones with noise cancellation and long battery life.',
      shortDescription: 'Premium wireless headphones',
      sku: 'HEADPHONES-BT-NC-BLK',
      price: 199.99,
      comparePrice: 249.99,
      cost: 80.00,
      categoryId: electronicsCategory?.id,
      images: JSON.stringify([
        'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg',
        'https://images.pexels.com/photos/1649771/pexels-photo-1649771.jpeg'
      ]),
      attributes: JSON.stringify({
        connectivity: 'Bluetooth 5.0',
        batteryLife: '30 hours',
        noiseCancellation: 'Active',
        color: 'Black',
        weight: '250g'
      }),
      isActive: true,
      isFeatured: true,
      weight: 250,
      dimensions: JSON.stringify({ length: 20, width: 18, height: 8 }),
    },
  ];

  await knex('products').insert(products);

  // Get inserted product IDs and create inventory records
  const insertedProducts = await knex('products').select('id');
  
  const inventoryRecords = insertedProducts.map(product => ({
    id: knex.raw('(UUID())'),
    productId: product.id,
    quantity: Math.floor(Math.random() * 100) + 20, // Random quantity between 20-120
    reservedQuantity: 0,
    lowStockThreshold: 10,
    trackQuantity: true,
    allowBackorders: false,
  }));

  await knex('inventory').insert(inventoryRecords);
}