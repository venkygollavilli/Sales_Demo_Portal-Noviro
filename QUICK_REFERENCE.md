# Sales Demo Portal 

## 🚀 Quick Start Commands

```bash
# Start Backend
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Start Frontend
cd frontend
npm run dev

# Reset Users
cd backend
source venv/bin/activate
python scripts/create_users.py
```

---

## 🔑 Default Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `Admin123!` |
| User | `user1` | `User123!` |

---

## 🌐 Key URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api |
| API Docs | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

---

## 📍 Key Routes

| Route | Description | Access |
|-------|-------------|--------|
| `/login` | Login page | Public |
| `/catalog` | Application catalog | User+ |
| `/catalog/:id` | Application details | User+ |
| `/catalog/:id/demo` | Demo video | User+ |
| `/admin/applications` | Admin panel | Admin |
| `/admin/users` | User management | Admin |

---

## 🏗️ Architecture Summary

**Frontend:** React + TypeScript + React Router  
**Backend:** FastAPI + SQLAlchemy + PostgreSQL  
**Auth:** JWT Tokens + Bcrypt  
**Scheduler:** APScheduler (3-hour health checks)  
**Encryption:** Fernet (credentials)

---

## 🔐 Security Features

- ✅ Password hashing (bcrypt)
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ Credential encryption (Fernet)
- ✅ SQL injection prevention (ORM)
- ✅ XSS prevention (React escaping)
- ✅ CORS configuration

---

## 📊 Database Tables

**users:**
- id, username, password_hash, role, created_at

**applications:**
- id, name, description, app_url, demo_video_url, 
  health_check_url, login_credentials (encrypted), 
  status, environment, last_checked_at, created_at

---

## 🔄 Key Workflows

1. **Login** → Get JWT → Store token → Redirect by role
2. **View Catalog** → GET /applications → Display cards
3. **View Details** → GET /applications/:id → Show info
4. **Create App** → POST /applications → Encrypt credentials → Save
5. **Health Check** → Scheduler → HTTP GET → Update status

---


## 📁 Important Files

**Backend:**
- `app/main.py` - FastAPI app entry
- `app/api/auth.py` - Authentication endpoints
- `app/api/applications.py` - Application CRUD
- `app/core/security.py` - Password/JWT/Encryption
- `app/services/scheduler.py` - Background tasks
- `app/models/` - Database models
- `app/schemas/` - Pydantic schemas

**Frontend:**
- `src/App.tsx` - Main app component
- `src/routes/AppRoutes.tsx` - Route configuration
- `src/auth/AuthContext.tsx` - Auth state
- `src/pages/Catalog/` - Catalog pages
- `src/pages/Admin/` - Admin pages
- `src/api/` - API client functions

---

## ⚡ Performance Targets

- Catalog load: < 3 seconds ✅
- Status refresh: < 1 second ⚠️ (currently 3.33s)
- Search/Filter: < 1 second ✅
- Form submission: < 1 second ✅

---

## 🐛 Common Issues

**Backend won't start:**
- Check port 8000 available
- Verify DATABASE_URL in .env
- Check virtual environment activated

**Frontend won't load:**
- Check port 5173 available
- Verify VITE_API_URL in .env
- Run `npm install`

**Login fails:**
- Reset users: `python scripts/create_users.py`
- Check backend running
- Verify credentials

**Applications not loading:**
- Check backend API accessible
- Verify database has applications
- Check browser console for errors

---


## 🎓 Key Concepts 

1. **RESTful API** - HTTP methods, status codes, resource design
2. **JWT Authentication** - Token generation, validation, expiration
3. **Database ORM** - SQLAlchemy models, queries, relationships
4. **React State** - useState, useEffect, Context API
5. **TypeScript** - Type safety, interfaces, generics
6. **Security** - Password hashing, encryption, access control

---


