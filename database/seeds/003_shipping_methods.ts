import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing entries
  await knex('shipping_methods').del();

  // Insert shipping methods
  await knex('shipping_methods').insert([
    {
      id: knex.raw('(UUID())'),
      name: 'Standard Shipping',
      description: 'Delivery within 5-7 business days',
      price: 9.99,
      estimatedDays: 6,
      isActive: true,
    },
    {
      id: knex.raw('(UUID())'),
      name: 'Express Shipping',
      description: 'Delivery within 2-3 business days',
      price: 19.99,
      estimatedDays: 2,
      isActive: true,
    },
    {
      id: knex.raw('(UUID())'),
      name: 'Overnight Shipping',
      description: 'Next business day delivery',
      price: 39.99,
      estimatedDays: 1,
      isActive: true,
    },
    {
      id: knex.raw('(UUID())'),
      name: 'Free Shipping',
      description: 'Free delivery for orders over $100',
      price: 0.00,
      estimatedDays: 7,
      isActive: true,
    },
  ]);
}