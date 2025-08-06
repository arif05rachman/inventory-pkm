# Puskesmas Project Structure

## Overview
This is a comprehensive healthcare management system for community health centers (Puskesmas) built with Go, Gin, and PostgreSQL.

## Directory Structure

```
puskesmas/
├── cmd/
│   └── server/
│       └── main.go                 # Application entry point
├── internal/
│   ├── config/
│   │   └── config.go              # Configuration management
│   ├── controllers/
│   │   ├── auth_controller.go     # Authentication endpoints
│   │   ├── patient_controller.go  # Patient management
│   │   ├── appointment_controller.go # Appointment management
│   │   ├── medical_record_controller.go # Medical records
│   │   ├── medicine_controller.go # Medicine management
│   │   ├── inventory_controller.go # Inventory management
│   │   └── auth_controller_test.go # Tests for auth controller
│   ├── middleware/
│   │   └── auth.go                # JWT authentication middleware
│   ├── models/
│   │   ├── user.go                # User model
│   │   ├── patient.go             # Patient model
│   │   ├── appointment.go         # Appointment model
│   │   ├── medical_record.go      # Medical record model
│   │   ├── medicine.go            # Medicine model
│   │   └── inventory.go           # Inventory model
│   └── routes/
│       └── routes.go              # API route definitions
├── pkg/
│   ├── database/
│   │   └── database.go            # Database connection and migration
│   └── utils/
│       └── password.go            # Password hashing utilities
├── scripts/
│   └── seed.go                    # Database seeding script
├── docs/
│   └── API.md                     # Comprehensive API documentation
├── go.mod                         # Go module definition
├── go.sum                         # Go module checksums
├── README.md                      # Project overview and setup
├── PROJECT_STRUCTURE.md           # This file
├── Makefile                       # Development commands
├── Dockerfile                     # Docker configuration
├── docker-compose.yml             # Docker Compose setup
└── env.example                    # Environment variables template
```

## Key Components

### 1. Models (internal/models/)
- **User**: Authentication and user management
- **Patient**: Patient information and demographics
- **Appointment**: Scheduling and appointment management
- **MedicalRecord**: Patient medical history and diagnoses
- **Medicine**: Medicine catalog and information
- **Inventory**: Stock management and tracking

### 2. Controllers (internal/controllers/)
- **AuthController**: Login, register, and profile management
- **PatientController**: CRUD operations for patients
- **AppointmentController**: Appointment scheduling and management
- **MedicalRecordController**: Medical record creation and retrieval
- **MedicineController**: Medicine catalog management
- **InventoryController**: Stock and inventory management

### 3. Middleware (internal/middleware/)
- **AuthMiddleware**: JWT token validation and user authentication

### 4. Database (pkg/database/)
- **Database connection**: PostgreSQL with GORM
- **Auto-migration**: Automatic table creation and schema updates

### 5. Utilities (pkg/utils/)
- **Password utilities**: Secure password hashing and verification

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

### Patients
- `GET /api/patients` - List all patients
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create new patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### Appointments
- `GET /api/appointments` - List all appointments
- `GET /api/appointments/:id` - Get appointment by ID
- `POST /api/appointments` - Create new appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Delete appointment

### Medical Records
- `GET /api/medical-records` - List all medical records
- `GET /api/medical-records/:id` - Get medical record by ID
- `POST /api/medical-records` - Create new medical record
- `PUT /api/medical-records/:id` - Update medical record
- `DELETE /api/medical-records/:id` - Delete medical record

### Medicines
- `GET /api/medicines` - List all medicines
- `GET /api/medicines/:id` - Get medicine by ID
- `POST /api/medicines` - Create new medicine
- `PUT /api/medicines/:id` - Update medicine
- `DELETE /api/medicines/:id` - Delete medicine

### Inventory
- `GET /api/inventories` - List all inventory items
- `GET /api/inventories/:id` - Get inventory by ID
- `POST /api/inventories` - Create new inventory item
- `PUT /api/inventories/:id` - Update inventory item
- `DELETE /api/inventories/:id` - Delete inventory item

## Database Schema

### Users Table
- id (UUID, Primary Key)
- username (String, Unique)
- email (String, Unique)
- password (String, Hashed)
- role (String)
- full_name (String)
- phone (String)
- is_active (Boolean)
- created_at (Timestamp)
- updated_at (Timestamp)
- deleted_at (Timestamp, Soft Delete)

### Patients Table
- id (UUID, Primary Key)
- nik (String, Unique, Indonesian ID)
- full_name (String)
- date_of_birth (Date)
- gender (String)
- address (String)
- phone (String)
- blood_type (String)
- allergies (String)
- emergency_contact (String)
- emergency_phone (String)
- created_at (Timestamp)
- updated_at (Timestamp)
- deleted_at (Timestamp, Soft Delete)

### Appointments Table
- id (UUID, Primary Key)
- patient_id (UUID, Foreign Key)
- doctor_id (UUID, Foreign Key)
- appointment_date (Timestamp)
- status (String)
- notes (String)
- created_at (Timestamp)
- updated_at (Timestamp)
- deleted_at (Timestamp, Soft Delete)

### Medical Records Table
- id (UUID, Primary Key)
- patient_id (UUID, Foreign Key)
- doctor_id (UUID, Foreign Key)
- visit_date (Timestamp)
- chief_complaint (String)
- diagnosis (String)
- treatment (String)
- prescription (String)
- notes (String)
- vital_signs (JSON String)
- created_at (Timestamp)
- updated_at (Timestamp)
- deleted_at (Timestamp, Soft Delete)

### Medicines Table
- id (UUID, Primary Key)
- name (String)
- generic_name (String)
- category (String)
- manufacturer (String)
- description (String)
- unit (String)
- price (Float)
- is_active (Boolean)
- created_at (Timestamp)
- updated_at (Timestamp)
- deleted_at (Timestamp, Soft Delete)

### Inventory Table
- id (UUID, Primary Key)
- medicine_id (UUID, Foreign Key)
- batch_number (String)
- quantity (Integer)
- expiry_date (Date)
- purchase_date (Date)
- supplier (String)
- purchase_price (Float)
- status (String)
- created_at (Timestamp)
- updated_at (Timestamp)
- deleted_at (Timestamp, Soft Delete)

## Security Features

1. **JWT Authentication**: Secure token-based authentication
2. **Password Hashing**: Bcrypt password hashing
3. **Role-based Access**: User roles (admin, doctor, nurse, user)
4. **Input Validation**: Request validation and sanitization
5. **Soft Deletes**: Data preservation with soft delete functionality

## Development Features

1. **Hot Reload**: Development server with automatic reloading
2. **Docker Support**: Complete containerization setup
3. **Database Seeding**: Initial data population
4. **Comprehensive Testing**: Unit and integration tests
5. **API Documentation**: Detailed endpoint documentation
6. **Makefile Commands**: Easy development workflow

## Deployment

### Local Development
```bash
# Install dependencies
go mod tidy

# Set up environment
cp env.example .env

# Run with hot reload
make dev

# Or run directly
make run
```

### Docker Deployment
```bash
# Build and run with Docker Compose
make docker-build
make docker-run

# Or use docker-compose directly
docker-compose up -d
```

### Production
```bash
# Build for production
make build

# Run with production environment
ENVIRONMENT=production ./bin/puskesmas
```

## Monitoring and Logging

- **Health Check**: `/health` endpoint for monitoring
- **Structured Logging**: Comprehensive logging throughout the application
- **Error Handling**: Proper error responses and logging
- **Database Monitoring**: Connection health and query logging

## Future Enhancements

1. **Swagger Documentation**: Auto-generated API documentation
2. **Redis Caching**: Performance optimization
3. **File Upload**: Medical document storage
4. **Reporting**: Analytics and reporting features
5. **Notifications**: SMS/Email notifications
6. **Mobile API**: Mobile application support
7. **Audit Trail**: Complete audit logging
8. **Backup System**: Automated database backups 