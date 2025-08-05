import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.alterTable('orders', (table) => {
    table.uuid('shippingMethodId').nullable();
    table.string('trackingNumber', 100).nullable();
    table.foreign('shippingMethodId').references('id').inTable('shipping_methods').onDelete('SET NULL');
    table.index(['shippingMethodId']);
    table.index(['trackingNumber']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.alterTable('orders', (table) => {
    table.dropForeign(['shippingMethodId']);
    table.dropColumn('shippingMethodId');
    table.dropColumn('trackingNumber');
  });
}