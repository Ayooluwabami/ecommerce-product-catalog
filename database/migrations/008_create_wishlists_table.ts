import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('wishlists', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.uuid('userId').notNullable();
    table.uuid('productId').notNullable();
    table.timestamps(true, true);
    
    table.foreign('userId').references('id').inTable('users').onDelete('CASCADE');
    table.foreign('productId').references('id').inTable('products').onDelete('CASCADE');
    table.unique(['userId', 'productId']); // One entry per user per product
    table.index(['userId']);
    table.index(['productId']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('wishlists');
}