import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.alterTable('orders', (table) => {
    table.uuid('couponId').nullable();
    table.string('couponCode', 50).nullable();
    table.foreign('couponId').references('id').inTable('coupons').onDelete('SET NULL');
    table.index(['couponId']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.alterTable('orders', (table) => {
    table.dropForeign(['couponId']);
    table.dropColumn('couponId');
    table.dropColumn('couponCode');
  });
}