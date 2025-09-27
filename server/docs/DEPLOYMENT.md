# Deployment Guide - Puskesmas Management System

Panduan lengkap untuk deployment sistem Puskesmas Management System di berbagai environment.

## 📋 Daftar Isi

1. [Development Setup](#development-setup)
2. [Production Deployment](#production-deployment)
3. [Docker Deployment](#docker-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Database Setup](#database-setup)
6. [Security Configuration](#security-configuration)
7. [Monitoring & Logging](#monitoring--logging)
8. [Troubleshooting](#troubleshooting)

---

## Development Setup

### Prerequisites

- Go 1.23+
- Docker & Docker Compose
- Git

### Quick Start

```bash
# Clone repository
git clone <repository-url>
cd puskesmas/project/server

# Setup environment
cp env.example .env

# Start database
docker-compose up -d db

# Install dependencies
go mod tidy

# Seed database
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable go run scripts/seed.go

# Run server
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable go run cmd/server/main.go
```

---

## Production Deployment

### 1. Server Requirements

**Minimum Requirements:**

- CPU: 2 cores
- RAM: 4GB
- Storage: 20GB SSD
- OS: Ubuntu 20.04+ / CentOS 8+ / RHEL 8+

**Recommended:**

- CPU: 4+ cores
- RAM: 8GB+
- Storage: 50GB+ SSD
- OS: Ubuntu 22.04 LTS

### 2. System Dependencies

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y docker.io docker-compose git curl

# CentOS/RHEL
sudo yum install -y docker docker-compose git curl
sudo systemctl start docker
sudo systemctl enable docker
```

### 3. Application Deployment

#### Option A: Docker Deployment (Recommended)

```bash
# Clone repository
git clone <repository-url>
cd puskesmas/project/server

# Create production environment file
cat > .env << EOF
DATABASE_URL=postgres://puskesmas_user:secure_password@db:5432/puskesmas_prod?sslmode=require
JWT_SECRET=your-super-secure-jwt-secret-key-change-this
PORT=8080
ENVIRONMENT=production
LOG_LEVEL=info
EOF

# Start services
docker-compose up -d

# Check status
docker-compose ps
docker-compose logs -f app
```

#### Option B: Binary Deployment

```bash
# Build binary
go build -o bin/puskesmas ./cmd/server

# Create systemd service
sudo tee /etc/systemd/system/puskesmas.service > /dev/null << EOF
[Unit]
Description=Puskesmas Management System
After=network.target

[Service]
Type=simple
User=puskesmas
WorkingDirectory=/opt/puskesmas
ExecStart=/opt/puskesmas/bin/puskesmas
Restart=always
RestartSec=5
Environment=DATABASE_URL=postgres://puskesmas_user:secure_password@localhost:5432/puskesmas_prod?sslmode=require
Environment=JWT_SECRET=your-super-secure-jwt-secret-key-change-this
Environment=PORT=8080
Environment=ENVIRONMENT=production

[Install]
WantedBy=multi-user.target
EOF

# Create user and directory
sudo useradd -r -s /bin/false puskesmas
sudo mkdir -p /opt/puskesmas
sudo cp bin/puskesmas /opt/puskesmas/
sudo chown -R puskesmas:puskesmas /opt/puskesmas

# Start service
sudo systemctl daemon-reload
sudo systemctl enable puskesmas
sudo systemctl start puskesmas
```

---

## Docker Deployment

### Docker Compose Configuration

```yaml
# docker-compose.prod.yml
version: "3.8"

services:
  app:
    build: .
    ports:
      - "8080:8080"
    environment:
      - DATABASE_URL=postgres://puskesmas_user:${DB_PASSWORD}@db:5432/puskesmas_prod?sslmode=require
      - JWT_SECRET=${JWT_SECRET}
      - ENVIRONMENT=production
      - PORT=8080
    depends_on:
      - db
    restart: unless-stopped
    networks:
      - puskesmas-network

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=puskesmas_prod
      - POSTGRES_USER=puskesmas_user
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    restart: unless-stopped
    networks:
      - puskesmas-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped
    networks:
      - puskesmas-network

volumes:
  postgres_data:

networks:
  puskesmas-network:
    driver: bridge
```

### Environment File (.env)

```env
# Database
DB_PASSWORD=your-super-secure-database-password

# JWT
JWT_SECRET=your-super-secure-jwt-secret-key-at-least-32-characters

# SSL (optional)
SSL_CERT_PATH=/etc/nginx/ssl/cert.pem
SSL_KEY_PATH=/etc/nginx/ssl/key.pem
```

### Nginx Configuration

```nginx
# nginx.conf
events {
    worker_connections 1024;
}

http {
    upstream puskesmas {
        server app:8080;
    }

    server {
        listen 80;
        server_name your-domain.com;

        # Redirect HTTP to HTTPS
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name your-domain.com;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;

        location / {
            proxy_pass http://puskesmas;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
```

---

## Environment Configuration

### Development Environment

```env
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable
JWT_SECRET=dev-secret-key
PORT=8080
ENVIRONMENT=development
LOG_LEVEL=debug
```

### Staging Environment

```env
DATABASE_URL=postgres://puskesmas_user:staging_password@staging-db:5432/puskesmas_staging?sslmode=require
JWT_SECRET=staging-secret-key
PORT=8080
ENVIRONMENT=staging
LOG_LEVEL=info
```

### Production Environment

```env
DATABASE_URL=postgres://puskesmas_user:production_password@prod-db:5432/puskesmas_prod?sslmode=require
JWT_SECRET=production-super-secure-secret-key
PORT=8080
ENVIRONMENT=production
LOG_LEVEL=warn
```

---

## Database Setup

### PostgreSQL Configuration

#### Production Database Setup

```sql
-- Create database and user
CREATE DATABASE puskesmas_prod;
CREATE USER puskesmas_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE puskesmas_prod TO puskesmas_user;

-- Create extensions
\c puskesmas_prod;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

#### Database Backup

```bash
# Create backup
docker exec server-db-1 pg_dump -U puskesmas_user puskesmas_prod > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
docker exec -i server-db-1 psql -U puskesmas_user puskesmas_prod < backup_file.sql
```

#### Automated Backups

```bash
#!/bin/bash
# backup.sh
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="puskesmas_backup_$DATE.sql"

docker exec server-db-1 pg_dump -U puskesmas_user puskesmas_prod > "$BACKUP_DIR/$BACKUP_FILE"

# Keep only last 7 days of backups
find $BACKUP_DIR -name "puskesmas_backup_*.sql" -mtime +7 -delete
```

```bash
# Add to crontab
0 2 * * * /path/to/backup.sh
```

---

## Security Configuration

### 1. Firewall Configuration

```bash
# Ubuntu/Debian (ufw)
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# CentOS/RHEL (firewalld)
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

### 2. SSL/TLS Configuration

```bash
# Generate self-signed certificate (development)
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes

# Or use Let's Encrypt (production)
sudo apt install certbot
sudo certbot certonly --standalone -d your-domain.com
```

### 3. Database Security

```sql
-- Create read-only user for reporting
CREATE USER puskesmas_readonly WITH PASSWORD 'readonly_password';
GRANT CONNECT ON DATABASE puskesmas_prod TO puskesmas_readonly;
GRANT USAGE ON SCHEMA public TO puskesmas_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO puskesmas_readonly;
```

### 4. Application Security

```go
// Add to main.go for production
if cfg.Environment == "production" {
    gin.SetMode(gin.ReleaseMode)

    // Add security headers
    router.Use(func(c *gin.Context) {
        c.Header("X-Content-Type-Options", "nosniff")
        c.Header("X-Frame-Options", "DENY")
        c.Header("X-XSS-Protection", "1; mode=block")
        c.Next()
    })
}
```

---

## Monitoring & Logging

### 1. Application Logs

```bash
# View application logs
docker-compose logs -f app

# View database logs
docker-compose logs -f db

# Log rotation
sudo tee /etc/logrotate.d/puskesmas > /dev/null << EOF
/var/log/puskesmas/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 puskesmas puskesmas
}
EOF
```

### 2. Health Monitoring

```bash
# Health check script
#!/bin/bash
# health_check.sh
HEALTH_URL="http://localhost:8080/health"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_URL)

if [ $RESPONSE -eq 200 ]; then
    echo "Service is healthy"
    exit 0
else
    echo "Service is unhealthy (HTTP $RESPONSE)"
    exit 1
fi
```

### 3. System Monitoring

```bash
# Install monitoring tools
sudo apt install htop iotop nethogs

# Monitor system resources
htop
iotop
nethogs
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Issues

```bash
# Check database status
docker-compose ps db
docker-compose logs db

# Test database connection
docker exec server-db-1 psql -U puskesmas_user -d puskesmas_prod -c "SELECT 1;"
```

#### 2. Application Not Starting

```bash
# Check application logs
docker-compose logs app

# Check environment variables
docker-compose exec app env | grep DATABASE_URL

# Restart application
docker-compose restart app
```

#### 3. Port Conflicts

```bash
# Check port usage
sudo netstat -tulpn | grep :8080
sudo lsof -i :8080

# Kill process using port
sudo kill -9 $(sudo lsof -t -i:8080)
```

#### 4. Memory Issues

```bash
# Check memory usage
free -h
docker stats

# Increase swap if needed
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

### Performance Optimization

#### 1. Database Optimization

```sql
-- Add indexes for better performance
CREATE INDEX idx_inventories_category ON inventories(category);
CREATE INDEX idx_inventories_status ON inventories(status);
CREATE INDEX idx_inventories_expiry_date ON inventories(expiry_date);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
```

#### 2. Application Optimization

```go
// Add connection pooling
db.SetMaxOpenConns(25)
db.SetMaxIdleConns(25)
db.SetConnMaxLifetime(5 * time.Minute)
```

#### 3. Nginx Optimization

```nginx
# Add to nginx.conf
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

# Add caching
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

---

## Backup & Recovery

### 1. Database Backup

```bash
# Full backup
docker exec server-db-1 pg_dump -U puskesmas_user puskesmas_prod > full_backup.sql

# Schema only
docker exec server-db-1 pg_dump -U puskesmas_user -s puskesmas_prod > schema_backup.sql

# Data only
docker exec server-db-1 pg_dump -U puskesmas_user -a puskesmas_prod > data_backup.sql
```

### 2. Application Backup

```bash
# Backup application files
tar -czf puskesmas_app_$(date +%Y%m%d).tar.gz /opt/puskesmas/

# Backup configuration
cp .env .env.backup
cp docker-compose.yml docker-compose.yml.backup
```

### 3. Recovery Process

```bash
# Restore database
docker exec -i server-db-1 psql -U puskesmas_user puskesmas_prod < full_backup.sql

# Restore application
tar -xzf puskesmas_app_20250927.tar.gz -C /
systemctl restart puskesmas
```

---

## Scaling

### Horizontal Scaling

```yaml
# docker-compose.scale.yml
version: "3.8"

services:
  app:
    build: .
    deploy:
      replicas: 3
    environment:
      - DATABASE_URL=postgres://puskesmas_user:${DB_PASSWORD}@db:5432/puskesmas_prod?sslmode=require
      - JWT_SECRET=${JWT_SECRET}
      - ENVIRONMENT=production
    depends_on:
      - db
    networks:
      - puskesmas-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - app
    networks:
      - puskesmas-network
```

### Load Balancer Configuration

```nginx
upstream puskesmas {
    server app_1:8080;
    server app_2:8080;
    server app_3:8080;
}
```

---

## Maintenance

### Regular Maintenance Tasks

```bash
# Weekly database maintenance
docker exec server-db-1 psql -U puskesmas_user puskesmas_prod -c "VACUUM ANALYZE;"

# Monthly log cleanup
find /var/log/puskesmas -name "*.log" -mtime +30 -delete

# Quarterly security updates
sudo apt update && sudo apt upgrade -y
docker-compose pull
docker-compose up -d
```

### Update Process

```bash
# Update application
git pull origin main
docker-compose build
docker-compose up -d

# Update database schema (if needed)
go run scripts/migrate.go
```

---

## Support & Maintenance

### Log Locations

- Application logs: `/var/log/puskesmas/`
- Docker logs: `docker-compose logs`
- System logs: `/var/log/syslog`

### Monitoring Commands

```bash
# Check service status
systemctl status puskesmas
docker-compose ps

# Check resource usage
htop
docker stats

# Check disk space
df -h
du -sh /var/lib/docker/volumes/
```

### Emergency Procedures

```bash
# Emergency stop
docker-compose down
systemctl stop puskesmas

# Emergency restart
docker-compose up -d
systemctl restart puskesmas

# Emergency backup
docker exec server-db-1 pg_dump -U puskesmas_user puskesmas_prod > emergency_backup.sql
```

---

**Dokumentasi ini akan terus diperbarui sesuai dengan perkembangan sistem.**
