# Development Guide - Puskesmas Management System

Panduan lengkap untuk development dan kontribusi pada sistem Puskesmas Management System.

## 📋 Daftar Isi

1. [Development Setup](#development-setup)
2. [Project Structure](#project-structure)
3. [Coding Standards](#coding-standards)
4. [Testing](#testing)
5. [Database Development](#database-development)
6. [API Development](#api-development)
7. [Frontend Integration](#frontend-integration)
8. [Debugging](#debugging)
9. [Performance Optimization](#performance-optimization)
10. [Contributing Guidelines](#contributing-guidelines)

---

## Development Setup

### Prerequisites

- Go 1.23+
- Docker & Docker Compose
- Git
- VS Code (recommended) atau editor lainnya
- Postman atau Insomnia (untuk testing API)

### Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd puskesmas/project/server

# Install Go dependencies
go mod tidy
go mod download

# Setup environment
cp env.example .env

# Start development database
docker-compose up -d db

# Wait for database to be ready
sleep 10

# Run database migrations and seeding
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable go run scripts/seed.go

# Start development server
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable go run cmd/server/main.go
```

### Development Tools

#### VS Code Extensions (Recommended)

```json
{
  "recommendations": [
    "golang.go",
    "ms-vscode.vscode-json",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next",
    "humao.rest-client"
  ]
}
```

#### Go Tools

```bash
# Install Go tools
go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest
go install github.com/air-verse/air@latest
go install github.com/swaggo/swag/cmd/swag@latest
```

---

## Project Structure

```
server/
├── cmd/
│   └── server/
│       └── main.go              # Application entry point
├── internal/                    # Private application code
│   ├── config/
│   │   └── config.go           # Configuration management
│   ├── controllers/
│   │   ├── auth_controller.go   # Authentication controller
│   │   └── inventory_controller.go # Inventory controller
│   ├── middleware/
│   │   ├── auth.go             # Authentication middleware
│   │   └── cors.go             # CORS middleware
│   ├── models/
│   │   ├── user.go             # User model
│   │   └── inventory.go        # Inventory model
│   └── routes/
│       └── routes.go           # Route definitions
├── pkg/                        # Public library code
│   ├── database/
│   │   └── database.go         # Database connection
│   └── utils/
│       └── password.go         # Utility functions
├── scripts/
│   └── seed.go                 # Database seeding
├── docs/                       # Documentation
├── tests/                      # Test files
├── docker-compose.yml          # Docker configuration
├── Dockerfile                  # Docker image
├── Makefile                    # Build commands
└── README.md                   # Project documentation
```

### Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client App    │    │   API Gateway   │    │   Auth Service   │
│   (Frontend)    │◄──►│   (Nginx)       │◄──►│   (JWT)          │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   Go Server     │
                       │   (Gin Router)  │
                       └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   PostgreSQL    │
                       │   Database      │
                       └─────────────────┘
```

---

## Coding Standards

### Go Code Style

#### 1. Naming Conventions

```go
// Package names: lowercase, no underscores
package controllers

// Types: PascalCase
type UserController struct {
    db *gorm.DB
}

// Functions: PascalCase for public, camelCase for private
func (c *UserController) GetUser() {} // Public
func (c *UserController) validateUser() {} // Private

// Variables: camelCase
var userID string
var isActive bool

// Constants: PascalCase or UPPER_CASE
const MaxRetries = 3
const API_VERSION = "v1"
```

#### 2. Error Handling

```go
// Always handle errors explicitly
user, err := c.db.Find(&user)
if err != nil {
    c.JSON(http.StatusInternalServerError, gin.H{
        "error": "Failed to fetch user",
        "message": err.Error(),
    })
    return
}

// Use custom error types
type ValidationError struct {
    Field   string `json:"field"`
    Message string `json:"message"`
}

func (e ValidationError) Error() string {
    return fmt.Sprintf("validation error on field %s: %s", e.Field, e.Message)
}
```

#### 3. Struct Tags

```go
type User struct {
    ID       uuid.UUID `json:"id" gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
    Username string    `json:"username" gorm:"uniqueIndex;not null" binding:"required,min=3,max=50"`
    Email    string    `json:"email" gorm:"uniqueIndex;not null" binding:"required,email"`
    Password string    `json:"-" gorm:"not null"` // Hidden from JSON
    Role     string    `json:"role" gorm:"default:user"`
    CreatedAt time.Time `json:"created_at" gorm:"autoCreateTime"`
    UpdatedAt time.Time `json:"updated_at" gorm:"autoUpdateTime"`
    DeletedAt *time.Time `json:"deleted_at,omitempty" gorm:"index"`
}
```

#### 4. Function Organization

```go
// Group related functions
type AuthController struct {
    db *gorm.DB
}

// Constructor
func NewAuthController(db *gorm.DB) *AuthController {
    return &AuthController{db: db}
}

// Public methods first
func (c *AuthController) Login(c *gin.Context) {
    // Implementation
}

func (c *AuthController) Register(c *gin.Context) {
    // Implementation
}

// Private methods last
func (c *AuthController) validateLoginRequest(req *LoginRequest) error {
    // Implementation
}
```

### API Design Standards

#### 1. RESTful Endpoints

```go
// Good: RESTful design
GET    /api/inventories          // Get all inventories
GET    /api/inventories/:id      // Get specific inventory
POST   /api/inventories          // Create inventory
PUT    /api/inventories/:id      // Update inventory
DELETE /api/inventories/:id      // Delete inventory

// Avoid: Non-RESTful design
GET    /api/getInventories
POST   /api/createInventory
POST   /api/updateInventory
```

#### 2. Response Format

```go
// Success response
type SuccessResponse struct {
    Status  string      `json:"status"`
    Message string      `json:"message"`
    Data    interface{} `json:"data,omitempty"`
}

// Error response
type ErrorResponse struct {
    Error   string `json:"error"`
    Message string `json:"message"`
    Code    int    `json:"code"`
}
```

#### 3. HTTP Status Codes

```go
// Use appropriate HTTP status codes
c.JSON(http.StatusOK, response)           // 200 - Success
c.JSON(http.StatusCreated, response)       // 201 - Created
c.JSON(http.StatusBadRequest, response)    // 400 - Bad Request
c.JSON(http.StatusUnauthorized, response)  // 401 - Unauthorized
c.JSON(http.StatusForbidden, response)    // 403 - Forbidden
c.JSON(http.StatusNotFound, response)     // 404 - Not Found
c.JSON(http.StatusInternalServerError, response) // 500 - Server Error
```

---

## Testing

### Unit Testing

```go
// internal/controllers/auth_controller_test.go
package controllers

import (
    "testing"
    "github.com/stretchr/testify/assert"
    "github.com/gin-gonic/gin"
)

func TestAuthController_Login(t *testing.T) {
    // Setup test database
    db := setupTestDB()
    controller := NewAuthController(db)

    // Test cases
    tests := []struct {
        name           string
        requestBody    LoginRequest
        expectedStatus int
    }{
        {
            name: "Valid login",
            requestBody: LoginRequest{
                Username: "admin",
                Password: "password123",
            },
            expectedStatus: 200,
        },
        {
            name: "Invalid credentials",
            requestBody: LoginRequest{
                Username: "admin",
                Password: "wrongpassword",
            },
            expectedStatus: 401,
        },
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            // Test implementation
            // ...
        })
    }
}
```

### Integration Testing

```go
// tests/integration_test.go
package tests

import (
    "testing"
    "net/http"
    "net/http/httptest"
    "github.com/stretchr/testify/assert"
)

func TestInventoryAPI(t *testing.T) {
    // Setup test server
    router := setupTestRouter()

    // Test GET /api/inventories
    w := httptest.NewRecorder()
    req, _ := http.NewRequest("GET", "/api/inventories", nil)
    req.Header.Set("Authorization", "Bearer test-token")

    router.ServeHTTP(w, req)

    assert.Equal(t, http.StatusOK, w.Code)
}
```

### Running Tests

```bash
# Run all tests
go test ./...

# Run tests with coverage
go test -cover ./...

# Run specific test
go test ./internal/controllers -v

# Run integration tests
go test ./tests -v
```

---

## Database Development

### Migrations

```go
// scripts/migrate.go
package main

import (
    "log"
    "puskesmas/internal/models"
    "puskesmas/pkg/database"
)

func main() {
    db, err := database.InitDB(os.Getenv("DATABASE_URL"))
    if err != nil {
        log.Fatal("Failed to connect to database:", err)
    }

    // Auto migrate models
    err = db.AutoMigrate(
        &models.User{},
        &models.Inventory{},
        // Add new models here
    )

    if err != nil {
        log.Fatal("Failed to migrate database:", err)
    }

    log.Println("Database migration completed successfully!")
}
```

### Database Seeding

```go
// scripts/seed.go
func seedUsers(db *gorm.DB) {
    // Check if users already exist
    var count int64
    db.Model(&models.User{}).Count(&count)
    if count > 0 {
        log.Println("Users already exist, skipping...")
        return
    }

    // Create users
    users := []models.User{
        {
            Username: "admin",
            Email:    "admin@puskesmas.com",
            Password:  hashedPassword,
            FullName:  "Administrator",
            Role:      "admin",
        },
        // Add more users...
    }

    for _, user := range users {
        if err := db.Create(&user).Error; err != nil {
            log.Printf("Failed to create user %s: %v", user.Username, err)
        }
    }
}
```

### Database Queries

```go
// Use GORM for database operations
func (c *InventoryController) GetInventories(ctx *gin.Context) {
    var inventories []models.Inventory

    // Build query with filters
    query := c.db.Model(&models.Inventory{})

    // Add filters
    if category := ctx.Query("category"); category != "" {
        query = query.Where("category = ?", category)
    }

    if status := ctx.Query("status"); status != "" {
        query = query.Where("status = ?", status)
    }

    // Pagination
    page := ctx.DefaultQuery("page", "1")
    limit := ctx.DefaultQuery("limit", "10")

    // Execute query
    if err := query.Find(&inventories).Error; err != nil {
        ctx.JSON(http.StatusInternalServerError, gin.H{
            "error": "Failed to fetch inventories",
        })
        return
    }

    ctx.JSON(http.StatusOK, gin.H{
        "inventories": inventories,
        "page":        page,
        "limit":       limit,
    })
}
```

---

## API Development

### Request/Response Models

```go
// Request models
type LoginRequest struct {
    Username string `json:"username" binding:"required"`
    Password string `json:"password" binding:"required"`
}

type CreateInventoryRequest struct {
    ItemName     string    `json:"item_name" binding:"required"`
    Category     string    `json:"category" binding:"required"`
    Quantity     int       `json:"quantity" binding:"required,min=1"`
    Unit         string    `json:"unit" binding:"required"`
    ExpiryDate   time.Time `json:"expiry_date" binding:"required"`
    PurchaseDate time.Time `json:"purchase_date" binding:"required"`
    Supplier     string    `json:"supplier" binding:"required"`
    PurchasePrice float64  `json:"purchase_price" binding:"required,min=0"`
    Status       string    `json:"status" binding:"omitempty,oneof=available low_stock out_of_stock expired"`
}

// Response models
type LoginResponse struct {
    Token string `json:"token"`
    User  User   `json:"user"`
}

type InventoryResponse struct {
    ID           uuid.UUID  `json:"id"`
    ItemName     string     `json:"item_name"`
    Category     string     `json:"category"`
    Quantity     int        `json:"quantity"`
    Unit         string     `json:"unit"`
    ExpiryDate   time.Time  `json:"expiry_date"`
    PurchaseDate time.Time  `json:"purchase_date"`
    Supplier     string     `json:"supplier"`
    PurchasePrice float64   `json:"purchase_price"`
    Status       string     `json:"status"`
    CreatedAt    time.Time  `json:"created_at"`
    UpdatedAt    time.Time  `json:"updated_at"`
}
```

### Validation

```go
// Custom validation functions
func validateInventoryRequest(req *CreateInventoryRequest) error {
    if req.ExpiryDate.Before(time.Now()) {
        return errors.New("expiry date cannot be in the past")
    }

    if req.PurchaseDate.After(time.Now()) {
        return errors.New("purchase date cannot be in the future")
    }

    return nil
}

// Use in controller
func (c *InventoryController) CreateInventory(ctx *gin.Context) {
    var req CreateInventoryRequest

    if err := ctx.ShouldBindJSON(&req); err != nil {
        ctx.JSON(http.StatusBadRequest, gin.H{
            "error": "Invalid request body",
            "message": err.Error(),
        })
        return
    }

    // Custom validation
    if err := validateInventoryRequest(&req); err != nil {
        ctx.JSON(http.StatusBadRequest, gin.H{
            "error": "Validation failed",
            "message": err.Error(),
        })
        return
    }

    // Create inventory...
}
```

### Middleware Development

```go
// Custom middleware
func LoggingMiddleware() gin.HandlerFunc {
    return gin.LoggerWithFormatter(func(param gin.LogFormatterParams) string {
        return fmt.Sprintf("%s - [%s] \"%s %s %s %d %s \"%s\" %s\"\n",
            param.ClientIP,
            param.TimeStamp.Format("02/Jan/2006:15:04:05 -0700"),
            param.Method,
            param.Path,
            param.Request.Proto,
            param.StatusCode,
            param.Latency,
            param.Request.UserAgent(),
            param.ErrorMessage,
        )
    })
}

// Rate limiting middleware
func RateLimitMiddleware() gin.HandlerFunc {
    return gin.HandlerFunc(func(c *gin.Context) {
        // Rate limiting implementation
        // ...
    })
}
```

---

## Frontend Integration

### CORS Configuration

```go
// middleware/cors.go
func SetupCORS() gin.HandlerFunc {
    return func(c *gin.Context) {
        c.Header("Access-Control-Allow-Origin", "*")
        c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization")

        if c.Request.Method == "OPTIONS" {
            c.AbortWithStatus(204)
            return
        }

        c.Next()
    }
}
```

### API Client Example (JavaScript)

```javascript
// api/client.js
class PuskesmasAPI {
  constructor(baseURL = "http://localhost:8080") {
    this.baseURL = baseURL;
    this.token = localStorage.getItem("token");
  }

  async login(username, password) {
    const response = await fetch(`${this.baseURL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();
    if (response.ok) {
      this.token = data.token;
      localStorage.setItem("token", data.token);
    }

    return data;
  }

  async getInventories() {
    const response = await fetch(`${this.baseURL}/api/inventories`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
      },
    });

    return response.json();
  }

  async createInventory(inventory) {
    const response = await fetch(`${this.baseURL}/api/inventories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
      },
      body: JSON.stringify(inventory),
    });

    return response.json();
  }
}

// Usage
const api = new PuskesmasAPI();
await api.login("admin", "password123");
const inventories = await api.getInventories();
```

---

## Debugging

### Development Tools

```bash
# Install debugging tools
go install github.com/go-delve/delve/cmd/dlv@latest
go install github.com/air-verse/air@latest

# Use Air for hot reloading
air

# Debug with Delve
dlv debug ./cmd/server/main.go
```

### Logging

```go
// Use structured logging
import "github.com/sirupsen/logrus"

var log = logrus.New()

func (c *AuthController) Login(ctx *gin.Context) {
    log.WithFields(logrus.Fields{
        "username": req.Username,
        "ip": ctx.ClientIP(),
    }).Info("Login attempt")

    // ... login logic

    log.WithFields(logrus.Fields{
        "user_id": user.ID,
        "success": true,
    }).Info("Login successful")
}
```

### Environment Variables for Debugging

```env
# .env.development
DATABASE_URL=postgres://postgres:password@localhost:5433/puskesmas?sslmode=disable
JWT_SECRET=dev-secret-key
PORT=8080
ENVIRONMENT=development
LOG_LEVEL=debug
GIN_MODE=debug
```

---

## Performance Optimization

### Database Optimization

```go
// Use connection pooling
func InitDB(databaseURL string) (*gorm.DB, error) {
    db, err := gorm.Open(postgres.Open(databaseURL), &gorm.Config{})
    if err != nil {
        return nil, err
    }

    // Configure connection pool
    sqlDB, err := db.DB()
    if err != nil {
        return nil, err
    }

    sqlDB.SetMaxOpenConns(25)
    sqlDB.SetMaxIdleConns(25)
    sqlDB.SetConnMaxLifetime(5 * time.Minute)

    return db, nil
}
```

### Caching

```go
// Add Redis caching
import "github.com/redis/go-redis/v9"

var rdb *redis.Client

func init() {
    rdb = redis.NewClient(&redis.Options{
        Addr: "localhost:6379",
    })
}

func (c *InventoryController) GetInventories(ctx *gin.Context) {
    // Check cache first
    cached, err := rdb.Get(ctx, "inventories").Result()
    if err == nil {
        ctx.Data(http.StatusOK, "application/json", []byte(cached))
        return
    }

    // Fetch from database
    var inventories []models.Inventory
    c.db.Find(&inventories)

    // Cache result
    jsonData, _ := json.Marshal(inventories)
    rdb.Set(ctx, "inventories", jsonData, time.Hour)

    ctx.JSON(http.StatusOK, inventories)
}
```

### Query Optimization

```go
// Use select specific fields
func (c *InventoryController) GetInventories(ctx *gin.Context) {
    var inventories []models.Inventory

    // Select only needed fields
    err := c.db.Select("id, item_name, category, quantity, status").
        Find(&inventories).Error

    if err != nil {
        ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    ctx.JSON(http.StatusOK, inventories)
}

// Use pagination
func (c *InventoryController) GetInventories(ctx *gin.Context) {
    page, _ := strconv.Atoi(ctx.DefaultQuery("page", "1"))
    limit, _ := strconv.Atoi(ctx.DefaultQuery("limit", "10"))
    offset := (page - 1) * limit

    var inventories []models.Inventory
    var total int64

    c.db.Model(&models.Inventory{}).Count(&total)
    c.db.Limit(limit).Offset(offset).Find(&inventories)

    ctx.JSON(http.StatusOK, gin.H{
        "inventories": inventories,
        "total": total,
        "page": page,
        "limit": limit,
    })
}
```

---

## Contributing Guidelines

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/new-feature
```

### Commit Message Format

```
type(scope): description

feat(auth): add JWT token refresh
fix(inventory): resolve pagination issue
docs(api): update endpoint documentation
test(controllers): add unit tests
```

### Code Review Checklist

- [ ] Code follows Go conventions
- [ ] All tests pass
- [ ] Documentation updated
- [ ] No security vulnerabilities
- [ ] Performance considerations
- [ ] Error handling implemented
- [ ] Logging added where appropriate

### Pull Request Template

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing

- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No merge conflicts
```

---

## Development Commands

### Makefile Commands

```makefile
# Development
.PHONY: dev
dev:
	air

# Testing
.PHONY: test
test:
	go test ./...

.PHONY: test-coverage
test-coverage:
	go test -cover ./...

# Linting
.PHONY: lint
lint:
	golangci-lint run

# Formatting
.PHONY: format
format:
	go fmt ./...

# Database
.PHONY: db-seed
db-seed:
	go run scripts/seed.go

.PHONY: db-migrate
db-migrate:
	go run scripts/migrate.go

# Docker
.PHONY: docker-dev
docker-dev:
	docker-compose up -d db
	sleep 5
	make db-seed
	go run cmd/server/main.go
```

### VS Code Tasks

```json
// .vscode/tasks.json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Run Server",
      "type": "shell",
      "command": "go",
      "args": ["run", "cmd/server/main.go"],
      "group": "build",
      "presentation": {
        "echo": true,
        "reveal": "always",
        "focus": false,
        "panel": "shared"
      }
    },
    {
      "label": "Run Tests",
      "type": "shell",
      "command": "go",
      "args": ["test", "./..."],
      "group": "test"
    }
  ]
}
```

---

**Happy Coding! 🚀**
