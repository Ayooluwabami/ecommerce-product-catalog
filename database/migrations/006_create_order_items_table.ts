import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('order_items', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.uuid('orderId').notNullable();
    table.uuid('productId').notNullable();
    table.string('productName', 200).notNullable();
    table.string('productSku', 100).notNullable();
    table.decimal('unitPrice', 10, 2).notNullable();
    table.integer('quantity').notNullable();
    table.decimal('totalPrice', 10, 2).notNullable();
    table.json('productSnapshot').nullable();
    table.timestamps(true, true);
    
    table.foreign('orderId').references('id').inTable('orders').onDelete('CASCADE');
    table.foreign('productId').references('id').inTable('products').onDelete('RESTRICT');
    table.index(['orderId']);
    table.index(['productId']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('order_items');
}