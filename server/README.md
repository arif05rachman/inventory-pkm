# Puskesmas Management System API

Sistem manajemen puskesmas berbasis REST API yang dibangun dengan Go, Gin framework, dan PostgreSQL. Sistem ini menyediakan fitur autentikasi, manajemen inventori obat, dan manajemen pengguna untuk pusat kesehatan masyarakat.

## 🚀 Fitur Utama

- **Autentikasi & Otorisasi**: Login/register dengan JWT token
- **Manajemen Inventori**: CRUD operasi untuk obat dan peralatan medis
- **Manajemen Pengguna**: Sistem role-based (admin, doctor, nurse)
- **Database Management**: PostgreSQL dengan GORM ORM
- **RESTful API**: Endpoint yang konsisten dan mudah digunakan
- **Docker Support**: Containerisasi untuk deployment yang mudah

## 🛠️ Teknologi yang Digunakan

- **Backend**: Go 1.23
- **Framework**: Gin Web Framework
- **Database**: PostgreSQL 15
- **ORM**: GORM v1.25.4
- **Authentication**: JWT (JSON Web Tokens)
- **Containerization**: Docker & Docker Compose
- **Environment**: godotenv untuk konfigurasi

## 📋 Prasyarat

- Go 1.23 atau lebih baru
- Docker & Docker Compose
- Git

## 🚀 Instalasi & Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd puskesmas/project/server
```

### 2. Setup Environment

```bash
# Copy file environment
cp env.example .env

# Edit konfigurasi database jika diperlukan
nano .env
```

### 3. Install Dependencies

```bash
go mod tidy
go mod download
```

### 4. Jalankan Database

```bash
# Start PostgreSQL dengan Docker
docker-compose up -d db

# Tunggu beberapa detik untuk database siap
sleep 5
```

### 5. Seed Database

```bash
# Jalankan script seeding untuk data awal
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable go run scripts/seed.go
```

### 6. Jalankan Server

```bash
# Development mode
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable go run cmd/server/main.go

# Atau menggunakan Makefile
make run
```

## 🐳 Docker Deployment

### Jalankan dengan Docker Compose

```bash
# Build dan jalankan semua service
docker-compose up -d

# Lihat logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📊 Data Awal

Setelah menjalankan seeding script, sistem akan memiliki data berikut:

### Users (Password: `password123`)

- **admin** - Administrator (admin@puskesmas.com)
- **doctor1** - Dr. Jane Smith (doctor1@puskesmas.com)
- **nurse1** - Nurse John Doe (nurse1@puskesmas.com)

### Inventory Items

- Paracetamol (100 tablet)
- Amoxicillin (50 capsule)
- Omeprazole (75 capsule)

## 🔧 Konfigurasi

### Environment Variables

```env
# Database Configuration
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Server Configuration
PORT=8080
ENVIRONMENT=development

# Optional: Logging
LOG_LEVEL=info
```

### Database Configuration

- **Host**: localhost
- **Port**: 5433 (default PostgreSQL: 5432)
- **Database**: puskesmas
- **Username**: postgres
- **Password**: password

## 🧪 Testing API

### Health Check

```bash
curl http://localhost:8080/health
```

### Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

### Get Inventories (dengan token)

```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:8080/api/inventories
```

## 📁 Struktur Proyek

```
server/
├── cmd/
│   └── server/
│       └── main.go              # Entry point aplikasi
├── internal/
│   ├── config/
│   │   └── config.go           # Konfigurasi aplikasi
│   ├── controllers/
│   │   ├── auth_controller.go   # Controller autentikasi
│   │   └── inventory_controller.go # Controller inventori
│   ├── middleware/
│   │   ├── auth.go             # Middleware autentikasi
│   │   └── cors.go             # Middleware CORS
│   ├── models/
│   │   ├── user.go             # Model pengguna
│   │   └── inventory.go        # Model inventori
│   └── routes/
│       └── routes.go           # Definisi routes
├── pkg/
│   ├── database/
│   │   └── database.go         # Konfigurasi database
│   └── utils/
│       └── password.go        # Utility password hashing
├── scripts/
│   └── seed.go                 # Script seeding database
├── docker-compose.yml          # Konfigurasi Docker
├── Dockerfile                  # Docker image configuration
├── Makefile                    # Build commands
└── README.md                   # Dokumentasi ini
```

## 🔐 Autentikasi

Sistem menggunakan JWT (JSON Web Tokens) untuk autentikasi:

1. **Login**: POST `/api/auth/login` dengan username/password
2. **Token**: Response berisi JWT token
3. **Authorization**: Gunakan token di header `Authorization: Bearer <token>`

### Role-based Access

- **admin**: Akses penuh ke semua fitur
- **doctor**: Akses ke inventori dan data pasien
- **nurse**: Akses terbatas ke inventori

## 🚀 Deployment

### Production Deployment

1. Set environment variables untuk production
2. Gunakan database production yang aman
3. Set `GIN_MODE=release`
4. Gunakan HTTPS
5. Setup reverse proxy (nginx)

### Environment Variables untuk Production

```env
ENVIRONMENT=production
DATABASE_URL=postgres://user:password@prod-db:5432/puskesmas
JWT_SECRET=your-super-secure-secret-key
PORT=8080
```

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Check database status
docker-compose ps

# Check database logs
docker-compose logs db

# Restart database
docker-compose restart db
```

### Port Conflicts

Jika port 5432 sudah digunakan, edit `docker-compose.yml`:

```yaml
ports:
  - "5433:5432" # Gunakan port 5433
```

### Permission Issues

```bash
# Fix Docker permissions
sudo chown -R $USER:$USER .
```

## 📝 API Documentation

Lihat [API.md](docs/API.md) untuk dokumentasi lengkap API endpoints.

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 📞 Support

Untuk pertanyaan atau dukungan, silakan buat issue di repository ini.

---

**Dibuat dengan ❤️ untuk Puskesmas Indonesia**
