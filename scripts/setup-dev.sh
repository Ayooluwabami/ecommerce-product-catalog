#!/bin/bash

# Development setup script for E-commerce Backend

echo "🚀 Setting up E-commerce Backend Development Environment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if MySQL is installed
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL is not installed. Please install MySQL 8+ first."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Copy environment file
if [ ! -f .env ]; then
    echo "📄 Creating environment file..."
    cp .env.example .env
    echo "⚠️  Please update .env file with your database credentials"
fi

# Create database if it doesn't exist
echo "🗄️  Setting up database..."
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS ecommerce;"

# Run migrations
echo "🔄 Running database migrations..."
npm run migrate:latest

# Run seeds
echo "🌱 Seeding database with sample data..."
npm run seed:run

echo "✅ Development environment setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Update .env file with your database credentials"
echo "2. Run 'npm run start:dev' to start the development server"
echo "3. Visit http://localhost:3000/api/docs for API documentation"
echo "4. Use admin@example.com / admin123 for admin access"
echo ""
echo "🔗 Useful commands:"
echo "  npm run start:dev     - Start development server"
echo "  npm run test          - Run tests"
echo "  npm run lint          - Lint code"
echo "  npm run migrate:make  - Create new migration"
echo "  npm run db:reset      - Reset database"