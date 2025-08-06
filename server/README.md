# Puskesmas Management System

A comprehensive healthcare management system for community health centers (Puskesmas) built with Go, Gin, and PostgreSQL.

## Features

- **User Management**: Authentication and authorization with JWT
- **Patient Management**: Complete patient records and medical history
- **Appointment System**: Schedule and manage patient appointments
- **Medical Records**: Digital health records and prescriptions
- **Inventory Management**: Medicine and medical supply tracking
- **Reporting**: Analytics and health statistics
- **API Documentation**: RESTful API with comprehensive endpoints

## Tech Stack

- **Backend**: Go 1.21+
- **Framework**: Gin Web Framework
- **Database**: PostgreSQL with GORM
- **Authentication**: JWT
- **Environment**: Docker support

## Project Structure

```
puskesmas/
├── cmd/
│   └── server/
│       └── main.go
├── internal/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── repositories/
│   ├── routes/
│   └── services/
├── pkg/
│   ├── database/
│   ├── utils/
│   └── validators/
├── docs/
├── migrations/
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── go.mod
└── README.md
```

## Getting Started

### Prerequisites

- Go 1.21 or higher
- PostgreSQL 12 or higher
- Docker (optional)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd puskesmas
```

2. Install dependencies:

```bash
go mod tidy
```

3. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Run database migrations:

```bash
go run cmd/server/main.go migrate
```

5. Start the server:

```bash
go run cmd/server/main.go
```

The server will start on `http://localhost:8080`

### Docker Setup

```bash
docker-compose up -d
```

## API Documentation

The API documentation is available at `/swagger/index.html` when running the server.

### Main Endpoints

- `POST /api/auth/login` - User authentication
- `POST /api/auth/register` - User registration
- `GET /api/patients` - Get all patients
- `POST /api/patients` - Create new patient
- `GET /api/appointments` - Get all appointments
- `POST /api/appointments` - Create new appointment
- `GET /api/medical-records` - Get medical records
- `POST /api/medical-records` - Create medical record

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
