// Global test setup
import { Test } from '@nestjs/testing';
import { DatabaseService } from '../src/database/database.service';

beforeAll(async () => {
  // Setup test database if needed
  process.env.NODE_ENV = 'test';
});

afterAll(async () => {
  // Cleanup
});