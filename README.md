# Sales_Demo_Portal-Noviro

A production-ready web application for managing and cataloging demo applications, designed for sales and pre-sales teams. This portal provides a centralized catalog of applications with health monitoring, demo video integration, and role-based access control.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Setup](#database-setup)
- [Testing](#testing)
- [Deployment](#deployment)
- [Security](#security)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The Sales Demo Portal is a full-stack application that enables teams to:
- Centralize all demo applications in one catalog
- Monitor application health status in real-time
- Access demo videos and application credentials securely
- Manage applications and users through an admin interface
- Search and filter applications by status, environment, and keywords

### Target Users
- **Sales Team** - Quick access to demo applications
- **Pre-Sales / Demo Team** - Manage and showcase applications
- **Internal Technical Team** - Admin access for system management

## ✨ Features

### Core Functionality
- ✅ **Application Catalog** - Browse all applications with search and filtering
- ✅ **Application Details** - View comprehensive application information
- ✅ **Health Status Monitoring** - Automated and manual health checks
- ✅ **Demo Video Integration** - Support for Google Drive and other video sources
- ✅ **User Management** - Create, view, and delete users with role-based access
- ✅ **Application Management** - Full CRUD operations for applications (Admin only)
- ✅ **Secure Credential Storage** - Encrypted login credentials
- ✅ **Role-Based Access Control** - Admin and User roles with appropriate permissions

### Performance
- ⚡ Catalog page loads within 3 seconds
- ⚡ Status refresh completes within 1 second
- ⚡ Search and filter operations < 1 second
- ⚡ Optimized database queries with indexes

### Security
- 🔐 JWT-based authentication
- 🔐 Bcrypt password hashing
- 🔐 Fernet encryption for sensitive credentials
- 🔐 SQL injection prevention (ORM)
- 🔐 XSS protection (React escaping)
- 🔐 CORS configuration
- 🔐 Rate limiting on authentication endpoints

## 🛠 Tech Stack

### Frontend
- **React 19.2** - UI library
- **TypeScript** - Type safety
- **React Router 7** - Client-side routing
- **Vite 7** - Build tool and dev server
- **Axios** - HTTP client
- **React Player** - Video playback support

### Backend
- **FastAPI 0.128** - Modern Python web framework
- **SQLAlchemy 2.0** - ORM and database toolkit
- **PostgreSQL** - Relational database
- **Alembic** - Database migrations
- **APScheduler** - Background task scheduling
- **Pydantic** - Data validation
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing
- **Cryptography (Fernet)** - Credential encryption

### Infrastructure
- **PostgreSQL** - Database server
- **Uvicorn** - ASGI server
- **Docker** (optional) - Containerization

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.10+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 18+** and npm - [Download Node.js](https://nodejs.org/)
- **PostgreSQL 12+** - [Download PostgreSQL](https://www.postgresql.org/download/)
- **Git** - [Download Git](https://git-scm.com/downloads)

### Verify Installation

```bash
python3 --version  # Should be 3.10 or higher
node --version     # Should be 18 or higher
npm --version      # Should be 9 or higher
psql --version     # Should be 12 or higher
```

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/venkatesh-gollavilli/Sales_Demo_Portal-Noviro.git
cd Sales_Demo_Portal-Noviro
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install
```

### 4. Database Setup

```bash
# Create PostgreSQL database
createdb sales_demo
# Or using psql:
psql -U postgres -c "CREATE DATABASE sales_demo;"
```

## ⚙️ Configuration

### Backend Configuration

Create a `.env` file in the `backend/` directory:

```bash
cd backend
touch .env
```

Add the following environment variables:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/sales_demo

# Security
SECRET_KEY=your-secret-key-here-generate-a-random-string

# CORS (optional, defaults include localhost:5173)
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Health Check Timeout (optional, default: 5 seconds)
HEALTH_CHECK_TIMEOUT=5

# Manual Refresh Timeout (optional, default: 1 second)
MANUAL_REFRESH_TIMEOUT=1
```

**Important:** Generate a secure `SECRET_KEY`:

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

### Frontend Configuration

Create a `.env` file in the `frontend/` directory:

```bash
cd frontend
touch .env
```

Add the following:

```env
VITE_API_URL=http://localhost:8000/api
```

## 🗄️ Database Setup

### 1. Run Database Migrations

```bash
cd backend
source venv/bin/activate  # Activate virtual environment

# Run migrations
alembic upgrade head
```

### 2. Create Default Users

```bash
# From backend directory
python scripts/create_users.py
```

This creates default users:
- **Admin:** `admin` / `Admin123!`
- **User:** `user1` / `User123!`

**⚠️ Security Note:** Change default passwords in production!

## ▶️ Running the Application

### Development Mode

#### Terminal 1: Backend Server

```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: `http://localhost:8000`

#### Terminal 2: Frontend Server

```bash
cd frontend
npm run dev
```

Frontend will be available at: `http://localhost:5173`

### Production Mode

#### Backend

```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

#### Frontend

```bash
cd frontend
npm run build
npm run preview
```

Or serve the `dist/` folder with a web server like Nginx.

## 📚 API Documentation

### Interactive API Docs

Once the backend is running, access the interactive API documentation:

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

### Key Endpoints

#### Authentication
```
POST   /api/auth/login          - User login
POST   /api/auth/register       - Create user (Admin only)
GET    /api/auth/users          - List users (Admin only)
DELETE /api/auth/users/{id}     - Delete user (Admin only)
```

#### Applications
```
GET    /api/applications                    - List applications (paginated)
GET    /api/applications/{id}              - Get application details
POST   /api/applications                   - Create application (Admin only)
PUT    /api/applications/{id}              - Update application (Admin only)
DELETE /api/applications/{id}              - Delete application (Admin only)
POST   /api/applications/{id}/refresh      - Refresh application status
```

#### Health Check
```
GET    /health                             - API health check
```

### Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 🗃️ Database Schema

### Users Table
```sql
- id (UUID, Primary Key)
- username (String, Unique, Not Null)
- password_hash (String, Not Null)
- role (String: 'ADMIN' or 'USER', Not Null)
- created_at (DateTime, Default: Now)
```

### Applications Table
```sql
- id (UUID, Primary Key)
- name (String, Not Null)
- description (String, Optional)
- app_url (String, Not Null)
- demo_video_url (String, Optional)
- health_check_url (String, Not Null)
- login_credentials (String, Encrypted, Optional)
- status (String: 'RUNNING', 'DOWN', 'MAINTENANCE', Default: 'DOWN')
- environment (String: 'PROD', 'DEV', Optional)
- last_checked_at (DateTime, Optional)
- created_at (DateTime, Default: Now)
```

### Indexes
- `idx_app_name` - On applications.name
- `idx_app_status` - On applications.status
- `idx_app_environment` - On applications.environment
- `idx_app_name_desc` - Composite on applications.name and description

## 🧪 Testing

### Backend Testing

```bash
cd backend
source venv/bin/activate

# Run tests (if test suite exists)
pytest

# Test API endpoints manually
curl http://localhost:8000/health
```

### Frontend Testing

```bash
cd frontend

# Run linter
npm run lint

# Build for production (checks for errors)
npm run build
```

### Manual Testing Checklist

1. **Authentication**
   - [ ] Login as admin
   - [ ] Login as regular user
   - [ ] Invalid credentials handling
   - [ ] Token expiration handling

2. **Application Catalog**
   - [ ] View all applications
   - [ ] Search functionality
   - [ ] Filter by status/environment
   - [ ] Pagination

3. **Application Management (Admin)**
   - [ ] Create application
   - [ ] Edit application
   - [ ] Delete application
   - [ ] Refresh status

4. **User Management (Admin)**
   - [ ] Create user
   - [ ] View users
   - [ ] Delete user

5. **Health Checks**
   - [ ] Manual refresh (< 1 second)
   - [ ] Automated refresh (every 3 hours)

## 🚢 Deployment

### Production Checklist

- [ ] Set strong `SECRET_KEY` in environment variables
- [ ] Use production database (not localhost)
- [ ] Configure proper CORS origins
- [ ] Enable HTTPS
- [ ] Set up database backups
- [ ] Configure logging
- [ ] Set up monitoring
- [ ] Change default user passwords
- [ ] Review security settings

### Environment Variables for Production

```env
DATABASE_URL=postgresql://user:pass@prod-db-host:5432/sales_demo
SECRET_KEY=<strong-random-secret-key>
ALLOWED_ORIGINS=https://yourdomain.com
HEALTH_CHECK_TIMEOUT=5
MANUAL_REFRESH_TIMEOUT=1
```



## 🔒 Security

### Implemented Security Measures

1. **Password Security**
   - Bcrypt hashing with salt rounds
   - Minimum password requirements

2. **Authentication**
   - JWT tokens with expiration (60 minutes)
   - Token validation on protected routes

3. **Data Encryption**
   - Fernet symmetric encryption for credentials
   - Secure key management

4. **API Security**
   - Rate limiting on login endpoint (5 attempts/minute)
   - SQL injection prevention via ORM
   - Input validation with Pydantic

5. **Frontend Security**
   - XSS protection (React auto-escaping)
   - Secure token storage
   - CORS configuration

### Security Best Practices

- ✅ Never commit `.env` files
- ✅ Use strong, unique `SECRET_KEY`
- ✅ Regularly update dependencies
- ✅ Use HTTPS in production
- ✅ Implement proper error handling (don't expose stack traces)
- ✅ Regular security audits
- ✅ Keep database credentials secure

## 🐛 Troubleshooting

### Common Issues

#### Backend Won't Start

**Problem:** Port 8000 already in use
```bash
# Find process using port 8000
lsof -i :8000
# Kill the process or use different port
uvicorn app.main:app --port 8001
```

**Problem:** Database connection error
```bash
# Verify DATABASE_URL in .env
# Test connection
psql $DATABASE_URL -c "SELECT 1;"
```

**Problem:** Module not found
```bash
# Ensure virtual environment is activated
source venv/bin/activate
# Reinstall dependencies
pip install -r requirements.txt
```

#### Frontend Won't Load

**Problem:** Port 5173 already in use
```bash
# Use different port
npm run dev -- --port 3000
```

**Problem:** API connection errors
```bash
# Verify VITE_API_URL in frontend/.env
# Check backend is running
curl http://localhost:8000/health
```

#### Login Fails

**Problem:** Invalid credentials
```bash
# Reset users
cd backend
source venv/bin/activate
python scripts/create_users.py
```

**Problem:** Token expiration
- Logout and login again
- Check token expiration time (default: 60 minutes)

#### Applications Not Loading

**Problem:** Database has no applications
```bash
# Create applications via admin panel or API
# Or check database
psql $DATABASE_URL -c "SELECT COUNT(*) FROM applications;"
```

**Problem:** CORS errors
```bash
# Verify ALLOWED_ORIGINS in backend/.env includes frontend URL
# Check browser console for specific CORS error
```

### Health Check Issues

**Problem:** Status refresh takes too long
- Check `MANUAL_REFRESH_TIMEOUT` setting (should be 1 second)
- Verify health check URLs are accessible
- Check network connectivity

**Problem:** Automated health checks not running
- Verify scheduler started (check logs)
- Check `app/main.py` startup event
- Review scheduler logs in `backend/logs/app.log`
   

### Code Style

- **Python:** Follow PEP 8
- **TypeScript:** Follow ESLint rules
- **Commits:** Use conventional commit messages
  - `feat:` New feature
  - `fix:` Bug fix
  - `docs:` Documentation
  - `refactor:` Code refactoring
  - `test:` Tests


## 📊 Project Structure

```
sales-demo-portal/
├── backend/
│   ├── app/
│   │   ├── api/           # API endpoints
│   │   ├── core/          # Configuration and security
│   │   ├── models/        # Database models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── services/      # Business logic
│   │   ├── database.py    # Database configuration
│   │   ├── deps.py        # Dependencies
│   │   └── main.py        # FastAPI application
│   ├── alembic/           # Database migrations
│   ├── logs/              # Application logs
│   ├── scripts/           # Utility scripts
│   ├── requirements.txt   # Python dependencies
│   └── .env               # Environment variables
├── frontend/
│   ├── src/
│   │   ├── api/           # API client functions
│   │   ├── auth/          # Authentication components
│   │   ├── components/     # Reusable components
│   │   ├── layouts/       # Layout components
│   │   ├── pages/         # Page components
│   │   ├── routes/        # Route configuration
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utility functions
│   ├── package.json       # Node dependencies
│   └── .env               # Environment variables
└── README.md              # This file
```

---

For detailed API documentation, visit: http://localhost:8000/docs (when backend is running)
