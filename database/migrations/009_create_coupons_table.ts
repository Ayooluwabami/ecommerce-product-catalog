import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('coupons', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.string('code', 50).unique().notNullable();
    table.string('name', 200).notNullable();
    table.text('description').nullable();
    table.enum('type', ['percentage', 'fixed']).notNullable();
    table.decimal('value', 10, 2).notNullable();
    table.decimal('minimumAmount', 10, 2).nullable();
    table.decimal('maximumDiscount', 10, 2).nullable();
    table.integer('usageLimit').nullable();
    table.integer('usedCount').defaultTo(0);
    table.boolean('isActive').defaultTo(true);
    table.timestamp('startsAt').nullable();
    table.timestamp('expiresAt').nullable();
    table.timestamps(true, true);
    
    table.index(['code']);
    table.index(['isActive']);
    table.index(['startsAt', 'expiresAt']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('coupons');
}