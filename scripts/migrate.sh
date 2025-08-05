#!/bin/bash

# Migration script for production deployment

set -e

echo "🚀 Starting database migration..."

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | xargs)
fi

# Check if database connection is available
echo "📡 Checking database connection..."
npm run knex -- raw "SELECT 1" || {
    echo "❌ Database connection failed"
    exit 1
}

# Run migrations
echo "📊 Running database migrations..."
npm run knex -- migrate:latest

# Check if we should run seeds (only in development)
if [ "$NODE_ENV" != "production" ]; then
    echo "🌱 Running database seeds..."
    npm run knex -- seed:run
else
    echo "⚠️  Skipping seeds in production environment"
fi

echo "✅ Database migration completed successfully!"