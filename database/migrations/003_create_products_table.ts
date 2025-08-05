import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('products', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.string('name', 200).notNullable();
    table.string('slug', 200).unique().notNullable();
    table.text('description').nullable();
    table.text('shortDescription').nullable();
    table.string('sku', 100).unique().notNullable();
    table.decimal('price', 10, 2).notNullable();
    table.decimal('comparePrice', 10, 2).nullable();
    table.decimal('cost', 10, 2).nullable();
    table.uuid('categoryId').notNullable();
    table.json('images').nullable();
    table.json('attributes').nullable();
    table.boolean('isActive').defaultTo(true);
    table.boolean('isFeatured').defaultTo(false);
    table.decimal('weight', 8, 2).nullable();
    table.json('dimensions').nullable();
    table.timestamps(true, true);
    
    table.foreign('categoryId').references('id').inTable('categories').onDelete('RESTRICT');
    table.index(['slug']);
    table.index(['sku']);
    table.index(['categoryId']);
    table.index(['isActive']);
    table.index(['isFeatured']);
    table.index(['price']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('products');
}