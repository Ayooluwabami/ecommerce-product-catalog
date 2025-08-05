import { Knex } from 'knex';
import * as bcrypt from 'bcryptjs';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing entries
  await knex('users').del();

  // Hash password
  const hashedPassword = await bcrypt.hash('admin123', 12);

  // Insert admin user
  await knex('users').insert([
    {
      id: knex.raw('(UUID())'),
      email: 'admin@example.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  ]);
}