import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('orders', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.string('orderNumber', 50).unique().notNullable();
    table.uuid('userId').notNullable();
    table.enum('status', [
      'pending',
      'confirmed', 
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'refunded'
    ]).defaultTo('pending');
    table.decimal('subtotal', 10, 2).notNullable();
    table.decimal('taxAmount', 10, 2).defaultTo(0);
    table.decimal('shippingAmount', 10, 2).defaultTo(0);
    table.decimal('discountAmount', 10, 2).defaultTo(0);
    table.decimal('totalAmount', 10, 2).notNullable();
    table.json('shippingAddress').notNullable();
    table.json('billingAddress').nullable();
    table.text('notes').nullable();
    table.timestamp('confirmedAt').nullable();
    table.timestamp('shippedAt').nullable();
    table.timestamp('deliveredAt').nullable();
    table.timestamps(true, true);
    
    table.foreign('userId').references('id').inTable('users').onDelete('RESTRICT');
    table.index(['orderNumber']);
    table.index(['userId']);
    table.index(['status']);
    table.index(['createdAt']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('orders');
}