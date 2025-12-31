# Attendance System

A comprehensive attendance management system built with NestJS microservices architecture. This application allows organizations to track employee attendance, manage user accounts, and handle file uploads for attendance verification.

## 🏗️ Architecture

The application follows a microservices architecture with the following components:

```
attendance_system/
├── apps/
│   ├── api-gateway/          # API Gateway service
│   ├── auth-service/         # Authentication service
│   ├── employee-service/     # Employee management service
│   ├── attendance-service/   # Attendance tracking service
│   └── file-service/         # File upload service
├── frontend/                 # React frontend application
├── database/                 # Database schema files
├── libs/                     # Shared libraries
├── uploads/                  # File upload directory
├── docker-compose.dev.yml    # Development Docker configuration
├── docker-compose.prod.yml   # Production Docker configuration
├── package.json              # Root package configuration
└── ...
```

### Services
- **API Gateway** (Port 3000): Main entry point for all requests
- **Auth Service** (Port 3001): Handles authentication and authorization
- **Employee Service** (Port 3002): Manages employee data
- **Attendance Service** (Port 3003): Tracks attendance records
- **File Service** (Port 3004): Handles file uploads for attendance verification
- **Frontend** (Port 5173): React-based user interface

## 🛠️ Installation

### Prerequisites
- Node.js v18 or higher
- MySQL 8.0 or higher (or Docker for containerized setup)
- npm or yarn package manager

### 1. Setup Database

#### Option A: Using Docker (Recommended)
```bash
# Start MySQL database using Docker
docker-compose -f docker-compose.dev.yml up -d
```

#### Option B: Local MySQL Setup
```bash
# Run the setup script (Windows)
setup-database.bat

# Or run the setup script (Linux/Mac)
./setup-database.sh
```

### 2. Environment Configuration

1. Copy `.env.example` to `.env` in the root directory:
```bash
cp .env.example .env
```

2. Copy `.env.example` to each microservice that uses the database:
```bash
# Copy to auth-service
cp .env.example apps/auth-service/.env

# Copy to employee-service
cp .env.example apps/employee-service/.env

# Copy to attendance-service
cp .env.example apps/attendance-service/.env
```

3. Update the environment variables in all `.env` files:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=attendance_system
DB_DATABASE=attendance_system

# JWT Configuration
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=60m

# Service Ports
API_GATEWAY_PORT=3000
AUTH_SERVICE_PORT=3001
EMPLOYEE_SERVICE_PORT=3002
ATTENDANCE_SERVICE_PORT=3003
FILE_SERVICE_PORT=3004

# Frontend
CORS_ORIGIN=http://localhost:5173
```

**Note**: The following microservices require database access and need their own .env files:
- `auth-service` - handles user authentication and authorization
- `employee-service` - manages employee data
- `attendance-service` - tracks attendance records

### 3. Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..
```

### 4. Run Development Server

```bash
# Start all services (Windows)
start-dev.bat

# Or start all services (Linux/Mac)
./start-dev.sh

# Or run manually
npm run start:dev
```

## 🚀 Running the Application

### Development Mode
```bash
npm run start:dev
# Or run individual services:
npm run start:dev:api-gateway
npm run start:dev:auth
npm run start:dev:employee
npm run start:dev:attendance
npm run start:dev:file
npm run start:dev:frontend
```

### Production Mode
```bash
# Build the application
npm run build

# Start in production mode
npm run start:prod
```

### Using Docker (Production)
```bash
# Build and start all services
docker-compose -f docker-compose.prod.yml up -d --build
```

## 🌐 Available Services

- **Frontend**: http://localhost:5173
- **API Gateway**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api/docs
- **Auth Service**: http://localhost:3001
- **Employee Service**: http://localhost:3002
- **Attendance Service**: http://localhost:3003
- **File Service**: http://localhost:3004

## 🔐 Default Login Credentials

- **Username**: admin
- **Password**: admin123

## 📁 Database Schema

The application uses MySQL database with the following main tables:
- `users`: User authentication and authorization
- `employees`: Employee information
- `attendances`: Attendance records with check-in/check-out times
- `files`: File upload metadata

## 🧪 Running Tests

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run end-to-end tests
npm run test:e2e

# Generate test coverage
npm run test:cov
```

## 🛠️ Additional Scripts

- `npm run lint`: Lint the codebase
- `npm run format`: Format the code with Prettier
- `node run_migration.js`: Run database migrations
- `node create-admin.js`: Generate admin user hash

## 🚢 Deployment

For production deployment, use the `docker-compose.prod.yml` file which includes:
- MySQL database
- All microservices
- Nginx for frontend serving
- Proper environment variable management

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the UNLICENSED License - see the LICENSE file for details.