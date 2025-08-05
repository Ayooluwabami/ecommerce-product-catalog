import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('reviews', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.uuid('productId').notNullable();
    table.uuid('userId').notNullable();
    table.integer('rating').notNullable().checkBetween([1, 5]);
    table.string('title', 200).nullable();
    table.text('comment').nullable();
    table.boolean('isVerifiedPurchase').defaultTo(false);
    table.boolean('isApproved').defaultTo(true);
    table.timestamps(true, true);
    
    table.foreign('productId').references('id').inTable('products').onDelete('CASCADE');
    table.foreign('userId').references('id').inTable('users').onDelete('CASCADE');
    table.unique(['productId', 'userId']); // One review per user per product
    table.index(['productId']);
    table.index(['userId']);
    table.index(['rating']);
    table.index(['isApproved']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('reviews');
}