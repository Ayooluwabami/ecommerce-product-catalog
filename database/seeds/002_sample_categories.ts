import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing entries
  await knex('categories').del();

  // Insert sample categories
  const electronicsId = knex.raw('(UUID())');
  const clothingId = knex.raw('(UUID())');
  const booksId = knex.raw('(UUID())');

  await knex('categories').insert([
    {
      id: electronicsId,
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic devices and accessories',
      isActive: true,
      sortOrder: 1,
    },
    {
      id: clothingId,
      name: 'Clothing',
      slug: 'clothing',
      description: 'Fashion and apparel',
      isActive: true,
      sortOrder: 2,
    },
    {
      id: booksId,
      name: 'Books',
      slug: 'books',
      description: 'Books and educational materials',
      isActive: true,
      sortOrder: 3,
    },
  ]);

  // Get the inserted category IDs for subcategories
  const categories = await knex('categories').select('id', 'slug');
  const electronicsCategory = categories.find(c => c.slug === 'electronics');
  const clothingCategory = categories.find(c => c.slug === 'clothing');

  // Insert subcategories
  await knex('categories').insert([
    {
      id: knex.raw('(UUID())'),
      name: 'Smartphones',
      slug: 'smartphones',
      description: 'Mobile phones and accessories',
      parentId: electronicsCategory.id,
      isActive: true,
      sortOrder: 1,
    },
    {
      id: knex.raw('(UUID())'),
      name: 'Laptops',
      slug: 'laptops',
      description: 'Portable computers',
      parentId: electronicsCategory.id,
      isActive: true,
      sortOrder: 2,
    },
    {
      id: knex.raw('(UUID())'),
      name: 'Men\'s Clothing',
      slug: 'mens-clothing',
      description: 'Fashion for men',
      parentId: clothingCategory.id,
      isActive: true,
      sortOrder: 1,
    },
    {
      id: knex.raw('(UUID())'),
      name: 'Women\'s Clothing',
      slug: 'womens-clothing',
      description: 'Fashion for women',
      parentId: clothingCategory.id,
      isActive: true,
      sortOrder: 2,
    },
  ]);
}