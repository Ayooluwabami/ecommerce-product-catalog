import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('OrdersController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let adminToken: string;
  let productId: string;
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
        email: 'admin@orders.com',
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
        email: 'user@orders.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      });

    authToken = userResponse.body.data.tokens.accessToken;

    // Create category and product for testing
    const categoryResponse = await request(app.getHttpServer())
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Order Test Category',
        slug: 'order-test-category',
      });

    categoryId = categoryResponse.body.data.id;

    const productResponse = await request(app.getHttpServer())
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Order Test Product',
        slug: 'order-test-product',
        sku: 'ORDER-TEST-001',
        price: 99.99,
        categoryId,
      });

    productId = productResponse.body.data.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/v1/orders (POST)', () => {
    it('should create a new order', () => {
      return request(app.getHttpServer())
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          items: [
            {
              productId,
              quantity: 2,
            },
          ],
          shippingAddress: {
            firstName: 'John',
            lastName: 'Doe',
            address1: '123 Main St',
            city: 'New York',
            state: 'NY',
            postalCode: '10001',
            country: 'USA',
          },
          shippingAmount: 9.99,
          taxAmount: 8.00,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.status).toBe('pending');
          expect(res.body.data.orderItems).toHaveLength(1);
        });
    });
  });

  describe('/api/v1/orders (GET)', () => {
    it('should get user orders', () => {
      return request(app.getHttpServer())
        .get('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.data).toBeInstanceOf(Array);
        });
    });
  });
});