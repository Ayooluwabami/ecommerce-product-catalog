import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('ProductsController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let adminToken: string;
  let categoryId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Create admin user and get token
    const adminResponse = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'admin@test.com',
        password: 'password123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
      });

    adminToken = adminResponse.body.data.tokens.accessToken;

    // Create regular user and get token
    const userResponse = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'user@test.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      });

    authToken = userResponse.body.data.tokens.accessToken;

    // Create a category for testing
    const categoryResponse = await request(app.getHttpServer())
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Category',
        slug: 'test-category',
        description: 'Test category for products',
      });

    categoryId = categoryResponse.body.data.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/v1/products (POST)', () => {
    it('should create a new product (admin)', () => {
      return request(app.getHttpServer())
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Product',
          slug: 'test-product',
          description: 'A test product',
          sku: 'TEST-001',
          price: 99.99,
          categoryId,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Test Product');
          expect(res.body.data.price).toBe(99.99);
        });
    });

    it('should return 403 for non-admin users', () => {
      return request(app.getHttpServer())
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Product 2',
          slug: 'test-product-2',
          sku: 'TEST-002',
          price: 49.99,
          categoryId,
        })
        .expect(403);
    });
  });

  describe('/api/v1/products (GET)', () => {
    it('should get all products', () => {
      return request(app.getHttpServer())
        .get('/api/v1/products')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.data).toBeInstanceOf(Array);
          expect(res.body.data.meta).toBeDefined();
        });
    });

    it('should filter products by category', () => {
      return request(app.getHttpServer())
        .get(`/api/v1/products?categoryId=${categoryId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.data).toBeInstanceOf(Array);
        });
    });

    it('should search products', () => {
      return request(app.getHttpServer())
        .get('/api/v1/products?search=Test')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.data).toBeInstanceOf(Array);
        });
    });
  });
});