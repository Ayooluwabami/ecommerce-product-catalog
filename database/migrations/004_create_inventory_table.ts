import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('inventory', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.uuid('productId').unique().notNullable();
    table.integer('quantity').defaultTo(0);
    table.integer('reservedQuantity').defaultTo(0);
    table.integer('lowStockThreshold').defaultTo(10);
    table.boolean('trackQuantity').defaultTo(true);
    table.boolean('allowBackorders').defaultTo(false);
    table.timestamps(true, true);
    
    table.foreign('productId').references('id').inTable('products').onDelete('CASCADE');
    table.index(['productId']);
    table.index(['quantity']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('inventory');
}