import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('shipping_methods', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.string('name', 100).notNullable();
    table.text('description').nullable();
    table.decimal('price', 10, 2).notNullable();
    table.integer('estimatedDays').notNullable();
    table.boolean('isActive').defaultTo(true);
    table.timestamps(true, true);
    
    table.index(['isActive']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('shipping_methods');
}