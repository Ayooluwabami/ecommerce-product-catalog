# E-commerce Product Catalog Backend

A comprehensive REST API for managing e-commerce products, categories, inventory, and orders built with NestJS, TypeScript, Knex.js, and MySQL.

## 🚀 Tech Stack

- **Framework**: NestJS with TypeScript
- **Database**: MySQL with Knex.js query builder
- **Authentication**: JWT with Passport
- **Validation**: class-validator & class-transformer
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest
- **Security**: Rate limiting, input validation, password hashing
- **Containerization**: Docker & Docker Compose
- **Code Quality**: ESLint, Prettier, Husky

## 📋 Features

- **Product Management**: CRUD operations with advanced filtering and search
- **Category Management**: Hierarchical categories with parent-child relationships
- **Inventory Management**: Real-time stock tracking and low-stock alerts
- **Order Processing**: Complete order lifecycle management
- **User Authentication**: JWT-based auth with role-based access control
- **Analytics Dashboard**: Business insights and reporting
- **Advanced Search**: Full-text search with filters and suggestions
- **Review System**: Product reviews and ratings
- **Wishlist**: User wishlist functionality
- **Coupon System**: Discount codes and promotions
- **API Documentation**: Interactive Swagger documentation
- **Security**: Rate limiting, input validation, and secure password handling
- **Health Monitoring**: Application health checks
- **Docker Support**: Containerized deployment

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v18+)
- MySQL (v8+)
- npm or yarn
- Docker & Docker Compose (optional)

## 🚀 Quick Start

### Development Setup
1. **Automated Setup**
   ```bash
   npm run setup:dev
   ```

2. **Manual Setup (Alternative)**
   ```bash
   # Install dependencies
   npm install
   
   # Setup environment
   cp .env.example .env
   # Edit .env with your configuration
   
   # Setup database
   npm run knex migrate:latest
   npm run knex seed:run
   ```

3. **Start Development Server**
   ```bash
   npm run start:dev
   ```

### Production Deployment

#### Option 1: Docker Compose (Recommended)
```bash
# Production deployment
docker-compose -f docker-compose.prod.yml up -d
```

#### Option 2: Manual Deployment
```bash
# Build application
npm run build

# Run migrations
npm run migrate

# Start production server
npm run start:prod
```

#### Option 3: PM2 Process Manager
```bash
# Install PM2 globally
npm install -g pm2

# Deploy with PM2
npm run deploy
```

### Database Management

```bash
# Create backup
npm run backup

# Restore from backup
npm run restore backups/backup_20231201_120000.sql

# Run specific migration
npm run knex migrate:up 001_create_users_table.ts

# Rollback migration
npm run knex migrate:down
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

## 📊 Monitoring & Health Checks

- **Health Check**: `GET /api/health`
- **Detailed Health**: `GET /api/health/detailed`
- **API Documentation**: `http://localhost:3000/api/docs`
- **Audit Logs**: `GET /api/audit/logs` (Admin only)

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `NODE_ENV` | Environment | `development` | No |
| `PORT` | Server port | `3000` | No |
| `DATABASE_URL` | MySQL connection string | - | Yes |
| `JWT_SECRET` | JWT signing secret | - | Yes |
| `JWT_EXPIRES_IN` | JWT expiration | `24h` | No |
| `CORS_ORIGIN` | Allowed origins (comma-separated) | `http://localhost:3000` | No |

### Database Configuration

The application uses MySQL with Knex.js for query building and migrations. Connection pooling is configured for optimal performance.

### Caching

Built-in memory cache for frequently accessed data:
- Product listings (5 minutes)
- Category trees (10 minutes)
- User sessions (30 minutes)

## 🛡️ Security Features

- **Authentication**: JWT-based with refresh tokens
- **Authorization**: Role-based access control (RBAC)
- **Rate Limiting**: IP-based request throttling
- **Input Validation**: Comprehensive DTO validation
- **Security Headers**: OWASP recommended headers
- **Audit Logging**: Complete action tracking
- **SQL Injection Protection**: Parameterized queries
- **XSS Protection**: Input sanitization

## 📈 Performance Optimizations

- **Database Indexing**: Optimized queries with proper indexes
- **Connection Pooling**: Efficient database connections
- **Caching Layer**: In-memory caching for frequent operations
- **Pagination**: Efficient data loading
- **Lazy Loading**: On-demand resource loading

## 🔍 API Features

### Core Modules
- **Products**: Full CRUD with advanced filtering and search
- **Categories**: Hierarchical category management
- **Inventory**: Real-time stock tracking and alerts
- **Orders**: Complete order lifecycle management
- **Users**: User management with role-based access
- **Authentication**: Secure login/logout with JWT

### Additional Features
- **Reviews**: Product rating and review system
- **Wishlists**: User wishlist management
- **Coupons**: Discount and promotion system
- **Shipping**: Multiple shipping method support
- **Notifications**: User notification system
- **Analytics**: Business intelligence dashboard
- **Search**: Advanced product search with filters
- **Audit**: Complete action logging and tracking

## 🐳 Docker Support

### Development
```bash
docker-compose up -d
```

### Production
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Custom Build
```bash
# Build image
docker build -t ecommerce-api .

# Run container
docker run -p 3000:3000 --env-file .env ecommerce-api
```

## 🚀 Deployment Options

### 1. Cloud Platforms
- **AWS**: ECS, Elastic Beanstalk, or EC2
- **Google Cloud**: Cloud Run or Compute Engine
- **Azure**: Container Instances or App Service
- **DigitalOcean**: App Platform or Droplets

### 2. VPS/Dedicated Servers
- Use PM2 for process management
- Nginx for reverse proxy and load balancing
- SSL/TLS certificates with Let's Encrypt

### 3. Container Orchestration
- Kubernetes deployment ready
- Docker Swarm support
- Health checks and auto-scaling

## 📚 API Documentation

Interactive API documentation is available at `/api/docs` when the server is running. The documentation includes:

- Complete endpoint reference
- Request/response schemas
- Authentication examples
- Try-it-out functionality
- Error code explanations

## 🔧 Development Tools

- **TypeScript**: Full type safety
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **Jest**: Testing framework
- **Swagger**: API documentation
- **Knex.js**: Database query builder
- **Class Validator**: Input validation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check DATABASE_URL format
   - Ensure MySQL server is running
   - Verify credentials and permissions

2. **Migration Errors**
   - Check database permissions
   - Ensure migrations are in correct order
   - Verify table dependencies

3. **Authentication Issues**
   - Check JWT_SECRET configuration
   - Verify token expiration settings
   - Ensure proper CORS configuration

4. **Performance Issues**
   - Check database indexes
   - Monitor query performance
   - Review caching configuration

### Getting Help

- Check the [API Documentation](http://localhost:3000/api/docs)
- Review the [Deployment Guide](docs/DEPLOYMENT.md)
- Check application logs for errors
- Use health check endpoints for diagnostics

---

**Built with ❤️ using NestJS, TypeScript, and MySQL**

### Docker Setup (Alternative)

1. **Using Docker Compose** (Recommended):
   ```bash
   # Start all services (MySQL, Redis, API)
   npm run docker:compose
   
   # Run migrations and seeds
   npm run migrate:latest
   npm run seed:run
   ```

2. **Manual Docker Build**:
   ```bash
   npm run docker:build
   npm run docker:run
   ```
## 📜 API Documentation

Access the interactive Swagger documentation at:
```
http://localhost:3000/api/docs
```

## 🏥 Health Monitoring

Check application health at:
```
http://localhost:3000/health
```

## 📊 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh token

### Products
- `GET /api/v1/products` - List products (with filtering)
- `GET /api/v1/products/:id` - Get product details
- `POST /api/v1/products` - Create product (Admin)
- `PUT /api/v1/products/:id` - Update product (Admin)
- `DELETE /api/v1/products/:id` - Delete product (Admin)

### Categories
- `GET /api/v1/categories` - List categories
- `GET /api/v1/categories/:id` - Get category details
- `POST /api/v1/categories` - Create category (Admin)
- `PUT /api/v1/categories/:id` - Update category (Admin)
- `DELETE /api/v1/categories/:id` - Delete category (Admin)

### Inventory
- `GET /api/v1/inventory` - List inventory items
- `GET /api/v1/inventory/:productId` - Get product inventory
- `PUT /api/v1/inventory/:productId` - Update inventory (Admin)

### Orders
- `GET /api/v1/orders` - List user orders
- `GET /api/v1/orders/:id` - Get order details
- `POST /api/v1/orders` - Create order
- `PUT /api/v1/orders/:id/status` - Update order status (Admin)

### Analytics (Admin Only)
- `GET /api/v1/analytics/dashboard` - Dashboard statistics
- `GET /api/v1/analytics/sales` - Sales analytics
- `GET /api/v1/analytics/products` - Product analytics

### Search
- `GET /api/v1/search/products` - Search products
- `GET /api/v1/search/suggestions` - Search suggestions
- `GET /api/v1/search/popular` - Popular search terms
## 🔒 Security Features

- JWT authentication with refresh tokens
- Role-based access control (User, Admin)
- Rate limiting (100 requests per 15 minutes)
- Input validation and sanitization
- Password hashing with bcrypt
- CORS protection
- Helmet security headers
- SQL injection prevention
- XSS protection

## 🔧 Code Quality

- **ESLint**: Code linting and style enforcement
- **Prettier**: Code formatting
- **TypeScript**: Type safety
- **Jest**: Unit and integration testing
- **Husky**: Git hooks for quality checks

## 🚀 Deployment

### Environment Variables
```env
NODE_ENV=production
PORT=3000
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_NAME=ecommerce
DATABASE_USER=your_user
DATABASE_PASSWORD=your_password
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
CORS_ORIGIN=https://your-frontend-domain.com
```

### Build & Deploy
```bash
npm run build
npm run start:prod
```

### Docker Deployment
```bash
# Production build
docker build -t ecommerce-api .

# Run with environment variables
docker run -p 3000:3000 \
  -e NODE_ENV=production \
  -e DATABASE_HOST=your-db-host \
  ecommerce-api
```
## 📁 Project Structure

```
src/
├── auth/                 # Authentication module
├── products/             # Product management
├── categories/           # Category management
├── inventory/            # Inventory tracking
├── orders/               # Order processing
├── users/                # User management
├── analytics/            # Business analytics
├── search/               # Search functionality
├── reviews/              # Product reviews
├── coupons/              # Discount system
├── common/               # Shared utilities
├── config/               # Configuration
├── database/             # Database setup & migrations
└── main.ts              # Application entry point
```

## 🔧 Database Schema

The application uses MySQL with the following main tables:
- `users` - User accounts and authentication
- `categories` - Product categories (hierarchical)
- `products` - Product information
- `inventory` - Stock tracking
- `orders` - Order information
- `order_items` - Order line items
- `reviews` - Product reviews and ratings
- `wishlists` - User wishlists
- `coupons` - Discount codes

## 🔄 Database Management

```bash
# Reset database (development only)
npm run db:reset

# Create new migration
npm run migrate:make migration_name

# Create new seed
npm run seed:make seed_name
```
## 📈 Monitoring & Logging

- Winston logger for structured logging
- Request/response logging middleware
- Error tracking and reporting
- Performance monitoring
- Health check endpoints
- Docker health checks

## 🚀 Performance Features

- Database query optimization
- Pagination for large datasets
- Efficient search algorithms
- Caching strategies (Redis ready)
- Connection pooling

## 📝 Development Workflow

```bash
# Install dependencies
npm install

# Start development
npm run start:dev

# Run tests
npm run test

# Lint code
npm run lint

# Format code
npm run format
```