import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('notifications', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.uuid('userId').notNullable();
    table.enum('type', [
      'order_confirmed',
      'order_shipped', 
      'order_delivered',
      'low_stock',
      'new_review',
      'price_drop'
    ]).notNullable();
    table.string('title', 200).notNullable();
    table.text('message').notNullable();
    table.json('data').nullable();
    table.boolean('isRead').defaultTo(false);
    table.timestamps(true, true);
    
    table.foreign('userId').references('id').inTable('users').onDelete('CASCADE');
    table.index(['userId']);
    table.index(['isRead']);
    table.index(['type']);
    table.index(['createdAt']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('notifications');
}