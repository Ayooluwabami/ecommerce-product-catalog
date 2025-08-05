import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing entries
  await knex('coupons').del();

  // Insert sample coupons
  await knex('coupons').insert([
    {
      id: knex.raw('(UUID())'),
      code: 'WELCOME10',
      name: 'Welcome Discount',
      description: 'Get 10% off your first order',
      type: 'percentage',
      value: 10,
      minimumAmount: 50.00,
      maximumDiscount: 20.00,
      usageLimit: 1000,
      usedCount: 0,
      isActive: true,
      startsAt: new Date('2024-01-01'),
      expiresAt: new Date('2024-12-31'),
    },
    {
      id: knex.raw('(UUID())'),
      code: 'SAVE50',
      name: 'Save $50',
      description: 'Get $50 off orders over $200',
      type: 'fixed',
      value: 50.00,
      minimumAmount: 200.00,
      usageLimit: 500,
      usedCount: 0,
      isActive: true,
      startsAt: new Date('2024-01-01'),
      expiresAt: new Date('2024-06-30'),
    },
    {
      id: knex.raw('(UUID())'),
      code: 'FREESHIP',
      name: 'Free Shipping',
      description: 'Free shipping on all orders',
      type: 'fixed',
      value: 9.99,
      minimumAmount: 0,
      usageLimit: null,
      usedCount: 0,
      isActive: true,
      startsAt: new Date('2024-01-01'),
      expiresAt: null,
    },
  ]);
}