import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('(UUID())'));
    table.string('email', 255).unique().notNullable();
    table.string('password', 255).notNullable();
    table.string('firstName', 100).notNullable();
    table.string('lastName', 100).notNullable();
    table.enum('role', ['user', 'admin']).defaultTo('user');
    table.boolean('isActive').defaultTo(true);
    table.timestamp('emailVerifiedAt').nullable();
    table.timestamps(true, true);
    
    table.index(['email']);
    table.index(['role']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('users');
}