import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // Trust proxy for rate limiting and IP detection
  app.set('trust proxy', 1);
  const configService = app.get(ConfigService);

  // Security
  app.use(helmet());
  
  // CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  // Global prefix
  app.setGlobalPrefix('');

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('E-commerce Product Catalog API')
    .setDescription('A comprehensive REST API for e-commerce product catalog management')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Authentication', 'User authentication and authorization')
    .addTag('Users', 'User management')
    .addTag('Categories', 'Product category management')
    .addTag('Products', 'Product management')
    .addTag('Inventory', 'Inventory management')
    .addTag('Orders', 'Order processing')
    .addTag('Analytics', 'Business analytics and reporting')
    .addTag('Search', 'Product search and filtering')
    .addTag('Health Check', 'API health monitoring')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'E-commerce API Documentation',
  });

  const port = configService.get<number>('app.port') || 3000;
  await app.listen(port);

  
  const url = await app.getUrl();
  console.log(`🚀 Application is running on: ${url}`);
  console.log(`📚 API Documentation: ${url}/api/docs`);
  console.log(`🏥 Health Check: ${url}/api/health`);
  console.log(`🏥 Health Check: http://localhost:${port}/health`);
}

bootstrap();