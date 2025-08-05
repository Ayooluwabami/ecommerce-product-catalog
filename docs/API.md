# E-commerce API Documentation

## Overview
This document provides detailed information about the E-commerce Product Catalog API endpoints, authentication, and usage examples.

## Base URL
```
Development: http://localhost:3000
Production: https://your-api-domain.com
```

## Authentication
The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Getting Started
1. Register a new user account
2. Login to receive access and refresh tokens
3. Use the access token for authenticated requests
4. Refresh the token when it expires

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token

### Products
- `GET /api/v1/products` - List products with filtering
- `GET /api/v1/products/:id` - Get product details
- `GET /api/v1/products/slug/:slug` - Get product by slug
- `GET /api/v1/products/sku/:sku` - Get product by SKU
- `GET /api/v1/products/featured` - Get featured products
- `POST /api/v1/products` - Create product (Admin)
- `PATCH /api/v1/products/:id` - Update product (Admin)
- `DELETE /api/v1/products/:id` - Delete product (Admin)

### Categories
- `GET /api/v1/categories` - List all categories
- `GET /api/v1/categories/root` - Get root categories
- `GET /api/v1/categories/:id` - Get category details
- `GET /api/v1/categories/:id/children` - Get category with children
- `GET /api/v1/categories/slug/:slug` - Get category by slug
- `POST /api/v1/categories` - Create category (Admin)
- `PATCH /api/v1/categories/:id` - Update category (Admin)
- `DELETE /api/v1/categories/:id` - Delete category (Admin)

### Inventory
- `GET /api/v1/inventory` - List inventory items (Admin)
- `GET /api/v1/inventory/low-stock` - Get low stock items (Admin)
- `GET /api/v1/inventory/:productId` - Get product inventory (Admin)
- `PATCH /api/v1/inventory/:productId` - Update inventory (Admin)
- `POST /api/v1/inventory/:productId/adjust` - Adjust inventory (Admin)

### Orders
- `GET /api/v1/orders` - List user orders
- `GET /api/v1/orders/:id` - Get order details
- `POST /api/v1/orders` - Create new order
- `PATCH /api/v1/orders/:id/status` - Update order status (Admin)
- `DELETE /api/v1/orders/:id` - Delete order

### Reviews
- `GET /api/v1/reviews/product/:productId` - Get product reviews
- `GET /api/v1/reviews/product/:productId/stats` - Get rating statistics
- `GET /api/v1/reviews/:id` - Get review details
- `POST /api/v1/reviews` - Create review
- `PATCH /api/v1/reviews/:id` - Update review
- `DELETE /api/v1/reviews/:id` - Delete review

### Wishlists
- `GET /api/v1/wishlists` - Get user wishlist
- `POST /api/v1/wishlists/:productId` - Add to wishlist
- `GET /api/v1/wishlists/check/:productId` - Check if in wishlist
- `DELETE /api/v1/wishlists/:productId` - Remove from wishlist
- `DELETE /api/v1/wishlists` - Clear wishlist

### Search
- `GET /api/v1/search/products` - Search products
- `GET /api/v1/search/suggestions` - Get search suggestions
- `GET /api/v1/search/popular` - Get popular search terms

### Coupons
- `GET /api/v1/coupons` - List coupons (Admin)
- `GET /api/v1/coupons/:id` - Get coupon details (Admin)
- `POST /api/v1/coupons` - Create coupon (Admin)
- `POST /api/v1/coupons/validate` - Validate coupon code
- `PATCH /api/v1/coupons/:id` - Update coupon (Admin)
- `DELETE /api/v1/coupons/:id` - Delete coupon (Admin)

### Analytics
- `GET /api/v1/analytics/dashboard` - Dashboard stats (Admin)
- `GET /api/v1/analytics/sales` - Sales analytics (Admin)
- `GET /api/v1/analytics/products` - Product analytics (Admin)

### Notifications
- `GET /api/v1/notifications` - Get user notifications
- `GET /api/v1/notifications/unread-count` - Get unread count
- `PATCH /api/v1/notifications/:id/read` - Mark as read
- `PATCH /api/v1/notifications/mark-all-read` - Mark all as read

## Response Format
All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/products"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Bad Request",
  "message": "Validation failed",
  "statusCode": 400,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/products"
}
```

## Pagination
List endpoints support pagination with the following parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

Paginated responses include metadata:
```json
{
  "data": [...],
  "meta": {
    "currentPage": 1,
    "itemCount": 10,
    "itemsPerPage": 10,
    "totalItems": 100,
    "totalPages": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## Filtering and Sorting
Many endpoints support filtering and sorting:

### Products
- `search` - Search in name, description, SKU
- `categoryId` - Filter by category
- `minPrice` / `maxPrice` - Price range
- `isActive` - Filter by active status
- `isFeatured` - Filter by featured status
- `sortBy` - Sort field (name, price, createdAt)
- `sortOrder` - Sort direction (asc, desc)

### Orders
- `status` - Filter by order status
- `userId` - Filter by user (Admin only)
- `orderNumber` - Search by order number

## Error Codes
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## Rate Limiting
- 100 requests per 15 minutes per IP address
- Rate limit headers included in responses

## Examples

### Create Product
```bash
curl -X POST http://localhost:3000/api/v1/products \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Product",
    "slug": "new-product",
    "sku": "NEW-001",
    "price": 99.99,
    "categoryId": "category-uuid"
  }'
```

### Search Products
```bash
curl "http://localhost:3000/api/v1/products?search=phone&minPrice=100&maxPrice=1000&page=1&limit=10"
```

### Create Order
```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Authorization: Bearer <user-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "productId": "product-uuid",
        "quantity": 2
      }
    ],
    "shippingAddress": {
      "firstName": "John",
      "lastName": "Doe",
      "address1": "123 Main St",
      "city": "New York",
      "state": "NY",
      "postalCode": "10001",
      "country": "USA"
    }
  }'
```