# Puskesmas API Documentation

## Base URL
```
http://localhost:8080/api
```

## Authentication
Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### Authentication

#### POST /auth/login
Login with username and password.

**Request Body:**
```json
{
  "username": "doctor1",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "username": "doctor1",
    "email": "doctor@puskesmas.com",
    "full_name": "Dr. John Doe",
    "role": "doctor"
  }
}
```

#### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "username": "newuser",
  "email": "user@example.com",
  "password": "password123",
  "full_name": "New User",
  "phone": "+628123456789",
  "role": "user"
}
```

#### GET /auth/profile
Get current user profile (requires authentication).

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "username": "doctor1",
    "email": "doctor@puskesmas.com",
    "full_name": "Dr. John Doe",
    "phone": "+628123456789",
    "role": "doctor",
    "is_active": true,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### Patients

#### GET /patients
Get all patients with pagination.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "patients": [
    {
      "id": "uuid",
      "nik": "1234567890123456",
      "full_name": "John Doe",
      "date_of_birth": "1990-01-01T00:00:00Z",
      "gender": "male",
      "address": "Jl. Example No. 123",
      "phone": "+628123456789",
      "blood_type": "O+",
      "allergies": "None",
      "emergency_contact": "Jane Doe",
      "emergency_phone": "+628123456790"
    }
  ],
  "page": 1,
  "limit": 10
}
```

#### GET /patients/:id
Get patient by ID.

**Response:**
```json
{
  "patient": {
    "id": "uuid",
    "nik": "1234567890123456",
    "full_name": "John Doe",
    "date_of_birth": "1990-01-01T00:00:00Z",
    "gender": "male",
    "address": "Jl. Example No. 123",
    "phone": "+628123456789",
    "blood_type": "O+",
    "allergies": "None",
    "emergency_contact": "Jane Doe",
    "emergency_phone": "+628123456790"
  }
}
```

#### POST /patients
Create a new patient.

**Request Body:**
```json
{
  "nik": "1234567890123456",
  "full_name": "John Doe",
  "date_of_birth": "1990-01-01T00:00:00Z",
  "gender": "male",
  "address": "Jl. Example No. 123",
  "phone": "+628123456789",
  "blood_type": "O+",
  "allergies": "None",
  "emergency_contact": "Jane Doe",
  "emergency_phone": "+628123456790"
}
```

#### PUT /patients/:id
Update patient information.

#### DELETE /patients/:id
Delete a patient.

### Appointments

#### GET /appointments
Get all appointments with pagination.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "appointments": [
    {
      "id": "uuid",
      "patient_id": "uuid",
      "doctor_id": "uuid",
      "appointment_date": "2024-01-15T10:00:00Z",
      "status": "scheduled",
      "notes": "Regular checkup",
      "patient": {
        "id": "uuid",
        "full_name": "John Doe"
      },
      "doctor": {
        "id": "uuid",
        "full_name": "Dr. Jane Smith"
      }
    }
  ],
  "page": 1,
  "limit": 10
}
```

#### POST /appointments
Create a new appointment.

**Request Body:**
```json
{
  "patient_id": "uuid",
  "doctor_id": "uuid",
  "appointment_date": "2024-01-15T10:00:00Z",
  "notes": "Regular checkup"
}
```

### Medical Records

#### GET /medical-records
Get all medical records with pagination.

**Response:**
```json
{
  "medical_records": [
    {
      "id": "uuid",
      "patient_id": "uuid",
      "doctor_id": "uuid",
      "visit_date": "2024-01-10T09:00:00Z",
      "chief_complaint": "Headache",
      "diagnosis": "Tension headache",
      "treatment": "Rest and pain medication",
      "prescription": "Paracetamol 500mg",
      "notes": "Patient reports stress at work",
      "vital_signs": "{\"blood_pressure\":\"120/80\",\"temperature\":\"36.5\"}"
    }
  ]
}
```

#### POST /medical-records
Create a new medical record.

**Request Body:**
```json
{
  "patient_id": "uuid",
  "doctor_id": "uuid",
  "visit_date": "2024-01-10T09:00:00Z",
  "chief_complaint": "Headache",
  "diagnosis": "Tension headache",
  "treatment": "Rest and pain medication",
  "prescription": "Paracetamol 500mg",
  "notes": "Patient reports stress at work",
  "vital_signs": "{\"blood_pressure\":\"120/80\",\"temperature\":\"36.5\"}"
}
```

### Medicines

#### GET /medicines
Get all medicines.

**Response:**
```json
{
  "medicines": [
    {
      "id": "uuid",
      "name": "Paracetamol",
      "generic_name": "Acetaminophen",
      "category": "Analgesic",
      "manufacturer": "PT Kimia Farma",
      "description": "Pain reliever and fever reducer",
      "unit": "tablet",
      "price": 5000,
      "is_active": true
    }
  ]
}
```

#### POST /medicines
Create a new medicine.

**Request Body:**
```json
{
  "name": "Paracetamol",
  "generic_name": "Acetaminophen",
  "category": "Analgesic",
  "manufacturer": "PT Kimia Farma",
  "description": "Pain reliever and fever reducer",
  "unit": "tablet",
  "price": 5000
}
```

### Inventory

#### GET /inventories
Get all inventory items.

**Response:**
```json
{
  "inventories": [
    {
      "id": "uuid",
      "medicine_id": "uuid",
      "batch_number": "BATCH001",
      "quantity": 100,
      "expiry_date": "2025-12-31T00:00:00Z",
      "purchase_date": "2024-01-01T00:00:00Z",
      "supplier": "PT Supplier",
      "purchase_price": 4000,
      "status": "available",
      "medicine": {
        "id": "uuid",
        "name": "Paracetamol"
      }
    }
  ]
}
```

#### POST /inventories
Add new inventory item.

**Request Body:**
```json
{
  "medicine_id": "uuid",
  "batch_number": "BATCH001",
  "quantity": 100,
  "expiry_date": "2025-12-31T00:00:00Z",
  "purchase_date": "2024-01-01T00:00:00Z",
  "supplier": "PT Supplier",
  "purchase_price": 4000
}
```

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Invalid request data"
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid token"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error 