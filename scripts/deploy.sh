#!/bin/bash

# Production deployment script

echo "🚀 Deploying E-commerce Backend to Production..."

# Build the application
echo "🔨 Building application..."
npm run build

# Run database migrations
echo "🔄 Running database migrations..."
npm run migrate:latest

# Start the application
echo "▶️  Starting production server..."
npm run start:prod