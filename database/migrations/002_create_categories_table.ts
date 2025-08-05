import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('categories', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.string('name', 100).notNullable();
    table.string('slug', 100).unique().notNullable();
    table.text('description').nullable();
    table.string('image', 500).nullable();
    table.uuid('parentId').nullable();
    table.boolean('isActive').defaultTo(true);
    table.integer('sortOrder').defaultTo(0);
    table.timestamps(true, true);
    
    table.foreign('parentId').references('id').inTable('categories').onDelete('SET NULL');
    table.index(['slug']);
    table.index(['parentId']);
    table.index(['isActive']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('categories');
}