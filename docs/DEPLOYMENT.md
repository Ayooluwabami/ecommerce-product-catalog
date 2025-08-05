# Deployment Guide

## Prerequisites
- Node.js 18+
- MySQL 8+
- PM2 (for production process management)
- Nginx (for reverse proxy)
- SSL certificate

## Environment Setup

### 1. Production Environment Variables
Create a `.env.production` file:

```env
NODE_ENV=production
PORT=3000

# Database
DATABASE_HOST=your-db-host
DATABASE_PORT=3306
DATABASE_NAME=ecommerce_prod
DATABASE_USER=your-db-user
DATABASE_PASSWORD=your-secure-password

# JWT Secrets (generate strong secrets)
JWT_SECRET=your-super-secure-jwt-secret-here
JWT_EXPIRATION=15m
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-here
JWT_REFRESH_EXPIRATION=7d

# Security
BCRYPT_SALT_ROUNDS=12

# CORS
CORS_ORIGIN=https://your-frontend-domain.com

# Rate Limiting
THROTTLE_TTL=900000
THROTTLE_LIMIT=100
```

### 2. Database Setup
```bash
# Create production database
mysql -u root -p -e "CREATE DATABASE ecommerce_prod;"

# Create database user
mysql -u root -p -e "CREATE USER 'ecommerce_user'@'localhost' IDENTIFIED BY 'secure_password';"
mysql -u root -p -e "GRANT ALL PRIVILEGES ON ecommerce_prod.* TO 'ecommerce_user'@'localhost';"
mysql -u root -p -e "FLUSH PRIVILEGES;"
```

## Deployment Methods

### Method 1: Traditional Server Deployment

#### 1. Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2

# Install MySQL
sudo apt install mysql-server
sudo mysql_secure_installation
```

#### 2. Application Deployment
```bash
# Clone repository
git clone https://github.com/your-username/ecommerce-backend.git
cd ecommerce-backend

# Install dependencies
npm ci --only=production

# Build application
npm run build

# Set up environment
cp .env.example .env.production
# Edit .env.production with your values

# Run migrations
NODE_ENV=production npm run migrate:latest

# Seed database (optional)
NODE_ENV=production npm run seed:run

# Start with PM2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

#### 3. Nginx Configuration
Create `/etc/nginx/sites-available/ecommerce-api`:

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/ecommerce-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 4. SSL Setup with Let's Encrypt
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

### Method 2: Docker Deployment

#### 1. Build and Run
```bash
# Build image
docker build -t ecommerce-api .

# Run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

#### 2. Production Docker Compose
Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: ecommerce_mysql_prod
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${DATABASE_NAME}
      MYSQL_USER: ${DATABASE_USER}
      MYSQL_PASSWORD: ${DATABASE_PASSWORD}
    volumes:
      - mysql_prod_data:/var/lib/mysql
    networks:
      - ecommerce_network

  app:
    image: ecommerce-api:latest
    container_name: ecommerce_api_prod
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      DATABASE_HOST: mysql
      DATABASE_PORT: 3306
      DATABASE_NAME: ${DATABASE_NAME}
      DATABASE_USER: ${DATABASE_USER}
      DATABASE_PASSWORD: ${DATABASE_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
    depends_on:
      - mysql
    networks:
      - ecommerce_network

  nginx:
    image: nginx:alpine
    container_name: ecommerce_nginx_prod
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    networks:
      - ecommerce_network

volumes:
  mysql_prod_data:

networks:
  ecommerce_network:
    driver: bridge
```

### Method 3: Cloud Deployment (AWS/DigitalOcean/etc.)

#### AWS EC2 Deployment
1. Launch EC2 instance (Ubuntu 20.04+)
2. Configure security groups (ports 22, 80, 443)
3. Follow traditional server deployment steps
4. Set up RDS for MySQL (recommended)
5. Use Application Load Balancer for high availability

#### DigitalOcean App Platform
1. Connect GitHub repository
2. Configure build settings:
   - Build Command: `npm run build`
   - Run Command: `npm run start:prod`
3. Set environment variables
4. Configure managed database

## PM2 Configuration

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'ecommerce-api',
    script: 'dist/main.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

## Monitoring and Maintenance

### 1. Log Management
```bash
# PM2 logs
pm2 logs

# Application logs
tail -f logs/combined.log

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 2. Database Backup
```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u ecommerce_user -p ecommerce_prod > backup_$DATE.sql
```

### 3. Health Monitoring
Set up monitoring with:
- PM2 monitoring: `pm2 monitor`
- Uptime monitoring (UptimeRobot, Pingdom)
- Log aggregation (ELK stack, Datadog)

### 4. Security Checklist
- [ ] Use strong passwords and secrets
- [ ] Enable firewall (UFW)
- [ ] Regular security updates
- [ ] SSL/TLS certificates
- [ ] Database access restrictions
- [ ] Rate limiting configured
- [ ] Input validation enabled
- [ ] CORS properly configured

## Scaling Considerations

### Horizontal Scaling
- Use load balancer (Nginx, AWS ALB)
- Multiple application instances
- Shared database
- Redis for session storage

### Database Scaling
- Read replicas for read-heavy workloads
- Database connection pooling
- Query optimization
- Indexing strategy

### Caching
- Redis for application caching
- CDN for static assets
- Database query caching

## Troubleshooting

### Common Issues
1. **Database Connection Errors**
   - Check database credentials
   - Verify database server is running
   - Check network connectivity

2. **Permission Errors**
   - Verify file permissions
   - Check user privileges
   - Ensure proper ownership

3. **Memory Issues**
   - Monitor memory usage
   - Adjust PM2 instance count
   - Optimize database queries

4. **SSL Certificate Issues**
   - Verify certificate validity
   - Check domain configuration
   - Renew certificates regularly

### Performance Optimization
- Enable gzip compression
- Optimize database queries
- Use connection pooling
- Implement caching strategies
- Monitor and profile application