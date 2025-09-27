# Quick Start Guide - Puskesmas Management System

Panduan cepat untuk menjalankan sistem Puskesmas Management System.

## 🚀 Quick Start (5 Menit)

### 1. Prerequisites

```bash
# Pastikan sudah terinstall
go version    # Go 1.23+
docker --version
docker-compose --version
```

### 2. Clone & Setup

```bash
git clone <repository-url>
cd puskesmas/project/server
cp env.example .env
```

### 3. Start Database

```bash
docker-compose up -d db
```

### 4. Install Dependencies & Seed Database

```bash
go mod tidy
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable go run scripts/seed.go
```

### 5. Start Server

```bash
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable go run cmd/server/main.go
```

### 6. Test API

```bash
# Health check
curl http://localhost:8080/health

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

## 🔑 Default Credentials

| Username | Password    | Role          |
| -------- | ----------- | ------------- |
| admin    | password123 | Administrator |
| doctor1  | password123 | Doctor        |
| nurse1   | password123 | Nurse         |

## 📊 Sample Data

**Inventory Items:**

- Paracetamol (100 tablet)
- Amoxicillin (50 capsule)
- Omeprazole (75 capsule)

## 🛠️ Common Commands

```bash
# Start development
make dev

# Run tests
make test

# Build application
make build

# Clean build artifacts
make clean

# Docker commands
docker-compose up -d          # Start all services
docker-compose down           # Stop all services
docker-compose logs -f        # View logs
```

## 🔧 Troubleshooting

### Port 5432 Already in Use

```bash
# Check what's using port 5432
lsof -i :5432

# Kill process if needed
sudo kill -9 $(sudo lsof -t -i:5432)

# Or use different port in docker-compose.yml
```

### Database Connection Issues

```bash
# Check database status
docker-compose ps db

# Restart database
docker-compose restart db

# Check database logs
docker-compose logs db
```

### Server Won't Start

```bash
# Check if port 8080 is available
lsof -i :8080

# Use different port
PORT=8081 go run cmd/server/main.go
```

## 📱 API Testing

### Using curl

```bash
# Login and get token
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}' | jq -r '.token')

# Get inventories
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/inventories
```

### Using Postman

1. Import collection from `docs/Puskesmas_API.postman_collection.json`
2. Set base URL to `http://localhost:8080`
3. Login to get token
4. Use token in Authorization header

## 🐳 Docker Quick Start

```bash
# Start everything with Docker
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f app
```

## 📚 Next Steps

1. **Read Documentation**: [README.md](README.md)
2. **API Reference**: [API.md](docs/API.md)
3. **Development Guide**: [DEVELOPMENT.md](docs/DEVELOPMENT.md)
4. **Deployment Guide**: [DEPLOYMENT.md](docs/DEPLOYMENT.md)

## 🆘 Need Help?

- Check [Troubleshooting](#troubleshooting) section
- Review logs: `docker-compose logs -f`
- Check database: `docker-compose exec db psql -U postgres -d puskesmas`
- Create issue in repository

---

**Happy Coding! 🚀**
