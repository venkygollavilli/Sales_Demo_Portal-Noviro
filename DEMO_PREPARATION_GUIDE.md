# Sales Demo Portal - Demo Preparation Guide
**Complete Guide for Mentor Demo & Technical Interview**

---

## 📋 Table of Contents

1. [End-to-End Workflow](#end-to-end-workflow)
2. [System Architecture](#system-architecture)
3. [Key Features & How They Work](#key-features--how-they-work)
4. [Common Mentor Questions](#common-mentor-questions)
5. [Technical Concepts to Master](#technical-concepts-to-master)
6. [Demo Preparation Checklist](#demo-preparation-checklist)
7. [Troubleshooting Guide](#troubleshooting-guide)

---

## 🔄 End-to-End Workflow

### Workflow 1: Sales Person Using the Portal

```
1. Login (Regular User)
   ↓
2. View Catalog
   - Browse all available applications
   - See status badges (RUNNING/DOWN/MAINTENANCE)
   - Filter by status/environment
   - Search by name/description
   ↓
3. Click Application Card
   ↓
4. View Application Details
   - See full description
   - Get login credentials
   - Check current status
   - View environment (PROD/DEV)
   ↓
5. Open Application
   - Click "Open App" button
   - Opens in new tab
   - Use credentials to login
   ↓
6. Watch Demo Video (Optional)
   - Click "Watch Demo Video"
   - Video plays in embedded player
   - Learn about application features
   ↓
7. Refresh Status (If Needed)
   - Click "Refresh Status" button
   - System checks health endpoint
   - Status updates immediately
```

### Workflow 2: Admin Managing Applications

```
1. Login (Admin User)
   ↓
2. Redirected to Admin Panel
   - See applications table
   - View all applications with status
   ↓
3. Create New Application
   - Click "+ Create Application"
   - Fill form:
     * Name, Description
     * Application URL
     * Health Check URL
     * Demo Video URL (optional)
     * Environment (PROD/DEV)
     * Login Credentials (Username & Password)
   - Submit form
   - Application appears in catalog
   ↓
4. Edit Application
   - Click "Edit" button
   - Modify any field
   - Update status manually
   - Save changes
   ↓
5. Delete Application
   - Click "Delete" button
   - Confirm in modal
   - Application removed
   ↓
6. Refresh Status
   - Click refresh icon
   - Status updates from health check
```

### Workflow 3: Admin Managing Users

```
1. Login (Admin User)
   ↓
2. Navigate to Users
   - Click "Users" in navigation
   ↓
3. View User List
   - See all users
   - View roles (ADMIN/USER)
   - See creation dates
   ↓
4. Create New User
   - Click "+ Create User"
   - Enter username
   - Enter password (with validation)
   - Confirm password
   - Select role (ADMIN/USER)
   - Submit
   - User can now login
```

### Workflow 4: Automated Health Check (Background)

```
1. Scheduler Runs (Every 3 Hours)
   ↓
2. For Each Application:
   - Fetch health check URL
   - Send HTTP request
   - Check response status
   ↓
3. Update Status:
   - 200 OK → RUNNING
   - Error/Timeout → DOWN
   - Can be set to MAINTENANCE manually
   ↓
4. Update Database
   - Save new status
   - Update last_checked_at timestamp
```

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────┐
│   Frontend      │
│   (React)       │
│   Port: 5173    │
└────────┬────────┘
         │ HTTP/REST API
         │ JWT Authentication
         ↓
┌─────────────────┐
│   Backend       │
│   (FastAPI)     │
│   Port: 8000    │
└────────┬────────┘
         │
         ├──────────────┐
         │              │
         ↓              ↓
┌──────────────┐  ┌──────────────┐
│  PostgreSQL   │  │  Scheduler   │
│  Database     │  │  (APScheduler)│
│               │  │  Health Checks│
└──────────────┘  └──────────────┘
```

### Technology Stack

**Frontend:**
- React 19.2.0
- TypeScript
- React Router (v7)
- Axios (HTTP client)
- React Icons
- React Player (video)

**Backend:**
- FastAPI (Python)
- SQLAlchemy (ORM)
- Alembic (Migrations)
- PostgreSQL (Database)
- APScheduler (Background tasks)
- JWT (Authentication)
- Bcrypt (Password hashing)
- Fernet (Credential encryption)

**Infrastructure:**
- PostgreSQL Database
- RESTful API
- JWT Token-based Auth
- CORS enabled

---

## 🔑 Key Features & How They Work

### 1. Authentication System

**How it works:**
1. User enters username/password
2. Frontend sends POST to `/api/auth/login`
3. Backend verifies credentials using bcrypt
4. Backend generates JWT token with user role
5. Token stored in localStorage
6. Token sent in Authorization header for all requests
7. Backend validates token on each request

**Key Files:**
- `backend/app/api/auth.py` - Login endpoint
- `backend/app/core/security.py` - Password hashing, JWT
- `frontend/src/api/auth.api.ts` - Login API call
- `frontend/src/auth/AuthContext.tsx` - Auth state management

**Questions to expect:**
- "How do you handle password security?"
- "Explain JWT token flow"
- "How do you prevent unauthorized access?"

### 2. Role-Based Access Control (RBAC)

**How it works:**
1. JWT token contains user role (ADMIN/USER)
2. Frontend checks role for route protection
3. Backend validates role for admin endpoints
4. Regular users redirected from admin routes
5. Admin-only features hidden from regular users

**Key Files:**
- `backend/app/deps.py` - `require_admin()` dependency
- `frontend/src/auth/RequireAdmin.tsx` - Route protection
- `frontend/src/routes/AppRoutes.tsx` - Route configuration

**Questions to expect:**
- "How do you implement role-based access?"
- "What happens if a regular user tries to access admin routes?"
- "How do you secure admin endpoints?"

### 3. Application Catalog

**How it works:**
1. Frontend calls GET `/api/applications`
2. Backend queries database
3. Returns paginated list with filters
4. Frontend displays in responsive grid
5. Cards show key information
6. Click navigates to details

**Key Files:**
- `backend/app/api/applications.py` - List endpoint
- `frontend/src/pages/Catalog/CatalogPage.tsx` - Catalog page
- `frontend/src/components/application/ApplicationCard.tsx` - Card component

**Questions to expect:**
- "How do you handle pagination?"
- "Explain the search and filter implementation"
- "How do you optimize performance?"

### 4. Health Check System

**How it works:**
1. Each application has a health_check_url
2. Scheduler runs every 3 hours (background)
3. Sends HTTP GET to health endpoint
4. Checks response status code
5. Updates application status in database
6. Users can manually refresh status

**Key Files:**
- `backend/app/services/scheduler.py` - Background scheduler
- `backend/app/services/health_check.py` - Health check logic
- `backend/app/api/applications.py` - Refresh endpoint

**Questions to expect:**
- "How does the automated health check work?"
- "What happens if a health check fails?"
- "How do you handle timeouts?"
- "Explain the scheduler implementation"

### 5. Credential Encryption

**How it works:**
1. Login credentials stored as "username: password"
2. Encrypted using Fernet (symmetric encryption)
3. Key derived from SECRET_KEY
4. Encrypted before saving to database
5. Decrypted when displaying to users
6. Only authorized users can see credentials

**Key Files:**
- `backend/app/core/security.py` - Encryption functions
- `backend/app/api/applications.py` - Encrypt/decrypt on save/load

**Questions to expect:**
- "Why encrypt credentials in the database?"
- "How does Fernet encryption work?"
- "What happens if SECRET_KEY changes?"

### 6. Demo Video Integration

**How it works:**
1. Demo video URL stored (Google Drive link)
2. Frontend detects Google Drive URLs
3. Converts to preview format
4. Embeds in iframe or React Player
5. Handles errors gracefully
6. Shows "not available" if no video

**Key Files:**
- `frontend/src/pages/Application/DemoVideo.tsx` - Video page
- `frontend/src/components/application/ApplicationCard.tsx` - Video link

**Questions to expect:**
- "How do you handle different video sources?"
- "What if a video URL is invalid?"
- "Explain the Google Drive integration"

---

## ❓ Common Mentor Questions

### Architecture & Design Questions

**Q1: "Explain the overall architecture of your application."**
**Answer:**
- Frontend: React SPA with TypeScript
- Backend: FastAPI REST API
- Database: PostgreSQL
- Authentication: JWT tokens
- Background tasks: APScheduler
- Separation of concerns: API, services, models

**Q2: "Why did you choose FastAPI over Django/Flask?"**
**Answer:**
- Fast API performance (async support)
- Automatic API documentation (Swagger)
- Type hints and validation (Pydantic)
- Modern Python features
- Easy to learn and maintain

**Q3: "How do you handle database migrations?"**
**Answer:**
- Using Alembic for version control
- Migration files track schema changes
- Can rollback if needed
- Versioned migrations ensure consistency

### Security Questions

**Q4: "How do you secure user passwords?"**
**Answer:**
- Bcrypt hashing (one-way encryption)
- Salt included automatically
- Never store plain text passwords
- Password verification compares hashes

**Q5: "How do you prevent SQL injection?"**
**Answer:**
- SQLAlchemy ORM uses parameterized queries
- Never concatenate user input into SQL
- Input validation with Pydantic
- Type-safe queries

**Q6: "How do you handle authentication tokens?"**
**Answer:**
- JWT tokens stored in localStorage
- Token contains user info and role
- Expires after 60 minutes
- Sent in Authorization header
- Backend validates on each request

**Q7: "What about XSS attacks?"**
**Answer:**
- React automatically escapes content
- No innerHTML with user data
- Input sanitization
- Content Security Policy

### Database Questions

**Q8: "Explain your database schema."**
**Answer:**
- Users table: id, username, password_hash, role, created_at
- Applications table: id, name, description, URLs, status, environment, credentials, timestamps
- Relationships: Applications independent, users independent
- Indexes on username, status for performance

**Q9: "How do you handle database connections?"**
**Answer:**
- Connection pooling (SQLAlchemy)
- Session management per request
- Auto-close sessions
- Connection timeout handling

### Frontend Questions

**Q10: "Why React over Vue/Angular?"**
**Answer:**
- Component-based architecture
- Large ecosystem
- TypeScript support
- Virtual DOM for performance
- Easy state management

**Q11: "How do you manage state in React?"**
**Answer:**
- Context API for authentication
- Local state with useState
- Props for component communication
- localStorage for persistence

**Q12: "Explain your routing implementation."**
**Answer:**
- React Router v7
- Protected routes with RequireAuth
- Admin routes with RequireAdmin
- Dynamic routes for application details
- Programmatic navigation

### API Questions

**Q13: "How do you handle API errors?"**
**Answer:**
- Try-catch blocks
- HTTP status codes (400, 401, 403, 404, 500)
- User-friendly error messages
- Toast notifications
- Error boundaries

**Q14: "Explain CORS configuration."**
**Answer:**
- CORS middleware in FastAPI
- Allowed origins from environment
- Credentials enabled
- Preflight request handling

**Q15: "How do you handle pagination?"**
**Answer:**
- Backend: offset/limit query parameters
- Returns total count and page info
- Frontend: displays page numbers
- Efficient database queries

### Performance Questions

**Q16: "How do you optimize performance?"**
**Answer:**
- Database indexes
- Connection pooling
- Pagination for large datasets
- Lazy loading components
- Efficient React rendering

**Q17: "What about the health check performance issue?"**
**Answer:**
- Currently 3.33s (target 1s)
- Health check timeout is 5s
- Can reduce timeout
- Could use async processing
- Background jobs don't block UI

### Testing Questions

**Q18: "How do you test your application?"**
**Answer:**
- E2E test script for API testing
- Manual testing for UI
- Test plan document
- Health check verification
- Authentication testing

**Q19: "What test coverage do you have?"**
**Answer:**
- API endpoint testing
- Authentication flow
- CRUD operations
- Access control
- Error handling

### Deployment Questions

**Q20: "How would you deploy this application?"**
**Answer:**
- Frontend: Build static files, serve with Nginx
- Backend: Gunicorn/Uvicorn with reverse proxy
- Database: Managed PostgreSQL (AWS RDS, etc.)
- Environment variables for config
- Docker containers for consistency
- CI/CD pipeline for automation

---

## 📚 Technical Concepts to Master

### Backend Concepts

1. **RESTful API Design**
   - HTTP methods (GET, POST, PUT, DELETE)
   - Status codes
   - Resource naming
   - Request/response formats

2. **Database ORM (SQLAlchemy)**
   - Models and relationships
   - Queries and filtering
   - Transactions
   - Migrations

3. **Authentication & Authorization**
   - JWT tokens
   - Password hashing (bcrypt)
   - Role-based access control
   - Token expiration

4. **Background Tasks**
   - APScheduler
   - Cron-like scheduling
   - Async processing
   - Error handling

5. **API Security**
   - CORS
   - Input validation
   - SQL injection prevention
   - XSS prevention

### Frontend Concepts

1. **React Fundamentals**
   - Components and props
   - State management
   - Hooks (useState, useEffect, useContext)
   - Event handling

2. **React Router**
   - Route configuration
   - Navigation
   - Protected routes
   - Dynamic routes

3. **HTTP Client (Axios)**
   - API calls
   - Request/response interceptors
   - Error handling
   - Authentication headers

4. **TypeScript**
   - Type definitions
   - Interfaces
   - Type safety
   - Generic types

5. **State Management**
   - Context API
   - Local state
   - Props drilling
   - State persistence

### Database Concepts

1. **PostgreSQL**
   - Tables and relationships
   - Indexes
   - Constraints
   - Queries

2. **Database Design**
   - Normalization
   - Primary/Foreign keys
   - Data types
   - Timestamps

### DevOps Concepts

1. **Environment Variables**
   - Configuration management
   - Secrets handling
   - Environment-specific configs

2. **API Documentation**
   - Swagger/OpenAPI
   - Endpoint documentation
   - Request/response schemas

---

## ✅ Demo Preparation Checklist

### Before the Demo

- [ ] **Start Services**
  - [ ] Backend running on port 8000
  - [ ] Frontend running on port 5173
  - [ ] Database connected
  - [ ] Health check passes

- [ ] **Test Data Ready**
  - [ ] At least 5 applications in database
  - [ ] Applications with different statuses
  - [ ] Some with demo videos
  - [ ] Some with login credentials
  - [ ] Test users created (admin, user1)

- [ ] **Browser Ready**
  - [ ] Chrome/Edge browser open
  - [ ] DevTools available (F12)
  - [ ] Clear cache if needed

- [ ] **Knowledge Review**
  - [ ] Understand architecture
  - [ ] Know all features
  - [ ] Review code structure
  - [ ] Prepare answers to common questions

### During the Demo

**Demo Flow:**
1. **Start with Architecture Overview** (2 min)
   - Show folder structure
   - Explain tech stack
   - Show database schema

2. **Authentication Demo** (3 min)
   - Login as regular user
   - Show catalog
   - Login as admin
   - Show admin panel

3. **Regular User Flow** (5 min)
   - Browse catalog
   - View application details
   - Open application
   - Watch demo video
   - Refresh status

4. **Admin Flow** (5 min)
   - Create new application
   - Edit application
   - Delete application
   - Create new user
   - Show user list

5. **Technical Deep Dive** (10 min)
   - Show code structure
   - Explain authentication flow
   - Show database queries
   - Explain health check system
   - Show API documentation

6. **Q&A Session** (10 min)
   - Answer mentor questions
   - Discuss improvements
   - Explain design decisions

### Key Points to Emphasize

1. **Security**
   - Password hashing
   - JWT authentication
   - Role-based access
   - Credential encryption

2. **Architecture**
   - Clean separation of concerns
   - RESTful API design
   - Database design
   - Error handling

3. **User Experience**
   - Responsive design
   - Intuitive navigation
   - Error messages
   - Loading states

4. **Code Quality**
   - TypeScript for type safety
   - Code organization
   - Error handling
   - Documentation

---

## 🔧 Troubleshooting Guide

### Common Issues During Demo

**Issue 1: Backend Not Starting**
```bash
# Check if port 8000 is in use
lsof -i :8000

# Start backend
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Issue 2: Frontend Not Loading**
```bash
# Check if port 5173 is in use
lsof -i :5173

# Start frontend
cd frontend
npm run dev
```

**Issue 3: Database Connection Error**
```bash
# Check database is running
# Verify DATABASE_URL in .env
# Test connection
cd backend
source venv/bin/activate
python -c "from app.database import SessionLocal; db = SessionLocal(); print('Connected')"
```

**Issue 4: Login Not Working**
```bash
# Reset users
cd backend
source venv/bin/activate
python scripts/create_users.py
```

**Issue 5: Applications Not Loading**
- Check backend is running
- Check API endpoint: http://localhost:8000/api/applications
- Check browser console for errors
- Verify authentication token

---

## 📝 Quick Reference

### Default Credentials
- **Admin:** `admin` / `Admin123!`
- **User:** `user1` / `User123!`

### Key URLs
- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health

### Key Routes
- `/login` - Login page
- `/catalog` - Application catalog
- `/catalog/:id` - Application details
- `/catalog/:id/demo` - Demo video
- `/admin/applications` - Admin panel
- `/admin/users` - User management

### Important Files
- `backend/app/main.py` - FastAPI app
- `backend/app/api/auth.py` - Authentication
- `backend/app/api/applications.py` - Applications API
- `frontend/src/App.tsx` - React app
- `frontend/src/routes/AppRoutes.tsx` - Routes
- `frontend/src/auth/AuthContext.tsx` - Auth state

---

## 🎯 Final Tips

1. **Practice the Demo**
   - Run through the entire flow 2-3 times
   - Time yourself
   - Prepare for questions

2. **Know Your Code**
   - Be able to explain any part
   - Understand design decisions
   - Know limitations and improvements

3. **Be Honest**
   - Admit if you don't know something
   - Show willingness to learn
   - Discuss improvements

4. **Show Enthusiasm**
   - Demonstrate passion for the project
   - Explain challenges overcome
   - Show growth and learning

5. **Ask Questions**
   - Show interest in feedback
   - Ask about best practices
   - Discuss improvements

---

**Good luck with your demo! 🚀**

*Last Updated: January 18, 2026*
