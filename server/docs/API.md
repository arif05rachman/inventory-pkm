# Puskesmas API Documentation

Dokumentasi lengkap untuk REST API Puskesmas Management System.

## Base URL

```
http://localhost:8080
```

## Authentication

API menggunakan JWT (JSON Web Tokens) untuk autentikasi. Setelah login, gunakan token di header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

Semua response menggunakan format JSON dengan struktur:

```json
{
  "status": "success|error",
  "message": "Description",
  "data": {} // Optional
}
```

## Error Handling

Error responses menggunakan HTTP status codes yang sesuai:

- `200` - Success
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Endpoints

### Health Check

#### GET /health

Check status server

**Response:**

```json
{
  "status": "OK",
  "message": "Puskesmas API is running"
}
```

---

## Authentication Endpoints

### POST /api/auth/login

Login user ke sistem

**Request Body:**

```json
{
  "username": "admin",
  "password": "password123"
}
```

**Response:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "309c9dcd-98a4-4c05-b5c4-34471925d560",
    "username": "admin",
    "email": "admin@puskesmas.com",
    "full_name": "Administrator",
    "role": "admin"
  }
}
```

### POST /api/auth/register

Register user baru

**Request Body:**

```json
{
  "username": "newuser",
  "email": "newuser@puskesmas.com",
  "password": "password123",
  "full_name": "New User",
  "phone": "+628123456789",
  "role": "nurse"
}
```

**Response:**

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "username": "newuser",
    "email": "newuser@puskesmas.com",
    "full_name": "New User",
    "role": "nurse"
  }
}
```

### GET /api/auth/profile

Get profile user yang sedang login

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
{
  "user": {
    "id": "309c9dcd-98a4-4c05-b5c4-34471925d560",
    "username": "admin",
    "email": "admin@puskesmas.com",
    "full_name": "Administrator",
    "phone": "+628123456789",
    "role": "admin",
    "is_active": true,
    "created_at": "2025-09-27T01:28:47.399Z",
    "updated_at": "2025-09-27T01:28:47.399Z"
  }
}
```

---

## Inventory Endpoints

> **Note:** Semua endpoint inventory memerlukan autentikasi

### GET /api/inventories

Get semua inventory items

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `page` (optional): Halaman (default: 1)
- `limit` (optional): Jumlah item per halaman (default: 10)
- `category` (optional): Filter berdasarkan kategori
- `status` (optional): Filter berdasarkan status

**Response:**

```json
{
  "inventories": [
    {
      "id": "74d23d21-e57c-4446-bd9c-ae2eedb79319",
      "item_name": "Paracetamol",
      "category": "Medicine",
      "quantity": 100,
      "unit": "tablet",
      "expiry_date": "2027-09-27T01:28:47.403Z",
      "purchase_date": "2025-09-27T01:28:47.403Z",
      "supplier": "PT Supplier Utama",
      "purchase_price": 4000,
      "status": "available",
      "created_at": "2025-09-27T01:28:47.403Z",
      "updated_at": "2025-09-27T01:28:47.403Z"
    }
  ],
  "page": 1,
  "limit": 10
}
```

### GET /api/inventories/:id

Get inventory item berdasarkan ID

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
{
  "inventory": {
    "id": "74d23d21-e57c-4446-bd9c-ae2eedb79319",
    "item_name": "Paracetamol",
    "category": "Medicine",
    "quantity": 100,
    "unit": "tablet",
    "expiry_date": "2027-09-27T01:28:47.403Z",
    "purchase_date": "2025-09-27T01:28:47.403Z",
    "supplier": "PT Supplier Utama",
    "purchase_price": 4000,
    "status": "available",
    "created_at": "2025-09-27T01:28:47.403Z",
    "updated_at": "2025-09-27T01:28:47.403Z"
  }
}
```

### POST /api/inventories

Create inventory item baru

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "item_name": "Ibuprofen",
  "category": "Medicine",
  "quantity": 50,
  "unit": "tablet",
  "expiry_date": "2026-12-31T23:59:59Z",
  "purchase_date": "2025-09-27T00:00:00Z",
  "supplier": "PT Supplier Baru",
  "purchase_price": 5000,
  "status": "available"
}
```

**Response:**

```json
{
  "message": "Inventory created successfully",
  "inventory": {
    "id": "new-uuid",
    "item_name": "Ibuprofen",
    "category": "Medicine",
    "quantity": 50,
    "unit": "tablet",
    "expiry_date": "2026-12-31T23:59:59Z",
    "purchase_date": "2025-09-27T00:00:00Z",
    "supplier": "PT Supplier Baru",
    "purchase_price": 5000,
    "status": "available",
    "created_at": "2025-09-27T01:28:47.403Z",
    "updated_at": "2025-09-27T01:28:47.403Z"
  }
}
```

### PUT /api/inventories/:id

Update inventory item

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "item_name": "Paracetamol Updated",
  "quantity": 150,
  "status": "low_stock"
}
```

**Response:**

```json
{
  "message": "Inventory updated successfully",
  "inventory": {
    "id": "74d23d21-e57c-4446-bd9c-ae2eedb79319",
    "item_name": "Paracetamol Updated",
    "category": "Medicine",
    "quantity": 150,
    "unit": "tablet",
    "expiry_date": "2027-09-27T01:28:47.403Z",
    "purchase_date": "2025-09-27T01:28:47.403Z",
    "supplier": "PT Supplier Utama",
    "purchase_price": 4000,
    "status": "low_stock",
    "created_at": "2025-09-27T01:28:47.403Z",
    "updated_at": "2025-09-27T01:28:47.403Z"
  }
}
```

### DELETE /api/inventories/:id

Delete inventory item (soft delete)

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
{
  "message": "Inventory deleted successfully"
}
```

---

## Data Models

### User Model

```json
{
  "id": "uuid",
  "username": "string (unique)",
  "email": "string (unique)",
  "password": "string (hashed)",
  "full_name": "string",
  "phone": "string",
  "role": "admin|doctor|nurse",
  "is_active": "boolean",
  "created_at": "timestamp",
  "updated_at": "timestamp",
  "deleted_at": "timestamp (nullable)"
}
```

### Inventory Model

```json
{
  "id": "uuid",
  "item_name": "string",
  "category": "string",
  "quantity": "integer",
  "unit": "string",
  "expiry_date": "timestamp",
  "purchase_date": "timestamp",
  "supplier": "string",
  "purchase_price": "decimal",
  "status": "available|low_stock|out_of_stock|expired",
  "created_at": "timestamp",
  "updated_at": "timestamp",
  "deleted_at": "timestamp (nullable)"
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "error": "Invalid request body",
  "message": "Validation failed"
}
```

### 401 Unauthorized

```json
{
  "error": "Unauthorized",
  "message": "Invalid or missing token"
}
```

### 403 Forbidden

```json
{
  "error": "Forbidden",
  "message": "Insufficient permissions"
}
```

### 404 Not Found

```json
{
  "error": "Not Found",
  "message": "Resource not found"
}
```

### 500 Internal Server Error

```json
{
  "error": "Internal Server Error",
  "message": "Something went wrong"
}
```

---

## Example Usage

### Complete Flow Example

1. **Login**

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

2. **Get Inventories**

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8080/api/inventories
```

3. **Create New Inventory**

```bash
curl -X POST http://localhost:8080/api/inventories \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "item_name": "Aspirin",
    "category": "Medicine",
    "quantity": 200,
    "unit": "tablet",
    "expiry_date": "2026-12-31T23:59:59Z",
    "purchase_date": "2025-09-27T00:00:00Z",
    "supplier": "PT Supplier",
    "purchase_price": 3000,
    "status": "available"
  }'
```

---

## Rate Limiting

API tidak memiliki rate limiting saat ini, namun disarankan untuk implementasi di production.

## CORS

API mendukung CORS untuk cross-origin requests. Konfigurasi dapat diatur di middleware CORS.

## Security Notes

- Semua password di-hash menggunakan bcrypt
- JWT tokens memiliki expiry time
- Database menggunakan soft delete
- Input validation pada semua endpoints
- CORS protection enabled
