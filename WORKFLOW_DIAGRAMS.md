# Sales Demo Portal - Workflow Diagrams

## Visual Workflow Representations

---

## 1. User Authentication Flow

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       │ 1. User enters credentials
       ↓
┌─────────────────┐
│  Login Page     │
│  (React)        │
└──────┬──────────┘
       │
       │ 2. POST /api/auth/login
       │    {username, password}
       ↓
┌─────────────────┐
│  FastAPI        │
│  /auth/login    │
└──────┬──────────┘
       │
       │ 3. Query database
       │    Verify password (bcrypt)
       ↓
┌─────────────────┐
│  PostgreSQL     │
│  users table    │
└──────┬──────────┘
       │
       │ 4. Return user data
       ↓
┌─────────────────┐
│  Generate JWT   │
│  Token          │
└──────┬──────────┘
       │
       │ 5. Return {token, user}
       ↓
┌─────────────────┐
│  Store Token    │
│  localStorage   │
└──────┬──────────┘
       │
       │ 6. Redirect based on role
       ↓
┌─────────────────┐
│  Admin → /admin │
│  User → /catalog│
└─────────────────┘
```

---

## 2. Application Catalog Flow

```
┌─────────────┐
│   User      │
│  (Logged in)│
└──────┬──────┘
       │
       │ 1. Navigate to /catalog
       ↓
┌─────────────────┐
│  Catalog Page   │
│  (React)        │
└──────┬──────────┘
       │
       │ 2. GET /api/applications
       │    Authorization: Bearer {token}
       ↓
┌─────────────────┐
│  FastAPI        │
│  /applications  │
└──────┬──────────┘
       │
       │ 3. Validate token
       │    Check user role
       ↓
┌─────────────────┐
│  Query Database │
│  SELECT * FROM  │
│  applications   │
└──────┬──────────┘
       │
       │ 4. Return applications
       │    Decrypt credentials
       ↓
┌─────────────────┐
│  Display Cards  │
│  - Name         │
│  - Status       │
│  - Environment  │
│  - Description  │
└─────────────────┘
```

---

## 3. Application Details Flow

```
┌─────────────┐
│   User      │
│  Clicks Card│
└──────┬──────┘
       │
       │ 1. Navigate to /catalog/:id
       ↓
┌─────────────────┐
│  Details Page   │
│  (React)        │
└──────┬──────────┘
       │
       │ 2. GET /api/applications/:id
       ↓
┌─────────────────┐
│  FastAPI        │
│  Get by ID      │
└──────┬──────────┘
       │
       │ 3. Query database
       │    Decrypt credentials
       ↓
┌─────────────────┐
│  Display Info   │
│  - Full details │
│  - Credentials  │
│  - Status       │
│  - URLs         │
└──────┬──────────┘
       │
       │ 4. User Actions:
       │    - Open App (new tab)
       │    - Watch Video
       │    - Refresh Status
       ↓
┌─────────────────┐
│  Action Handled │
└─────────────────┘
```

---

## 4. Health Check Flow (Automated)

```
┌─────────────────┐
│  APScheduler    │
│  (Every 3 hrs)  │
└──────┬──────────┘
       │
       │ 1. Trigger scheduled job
       ↓
┌─────────────────┐
│  Get All Apps   │
│  from Database  │
└──────┬──────────┘
       │
       │ 2. For each application:
       ↓
┌─────────────────┐
│  Health Check   │
│  Service        │
└──────┬──────────┘
       │
       │ 3. HTTP GET to
       │    health_check_url
       │    Timeout: 5 seconds
       ↓
┌─────────────────┐
│  External App   │
│  Health Endpoint │
└──────┬──────────┘
       │
       │ 4. Check response
       │    200 OK → RUNNING
       │    Error → DOWN
       ↓
┌─────────────────┐
│  Update Database│
│  - status       │
│  - last_checked │
└─────────────────┘
```

---

## 5. Admin Create Application Flow

```
┌─────────────┐
│   Admin     │
│  User       │
└──────┬──────┘
       │
       │ 1. Click "Create Application"
       ↓
┌─────────────────┐
│  Create Form     │
│  (React)         │
└──────┬──────────┘
       │
       │ 2. Fill form:
       │    - Name (required)
       │    - URLs (required)
       │    - Credentials (optional)
       │    - Environment (optional)
       ↓
┌─────────────────┐
│  Form Validation│
│  - Required fields
│  - URL format
└──────┬──────────┘
       │
       │ 3. POST /api/applications
       │    Authorization: Bearer {admin_token}
       ↓
┌─────────────────┐
│  FastAPI        │
│  Create Endpoint│
└──────┬──────────┘
       │
       │ 4. Validate admin role
       │    Encrypt credentials
       ↓
┌─────────────────┐
│  Insert into DB │
│  applications   │
└──────┬──────────┘
       │
       │ 5. Return created app
       ↓
┌─────────────────┐
│  Redirect to    │
│  Admin List     │
│  Show Success   │
└─────────────────┘
```

---

## 6. Credential Encryption Flow

```
┌─────────────────┐
│  Admin Enters   │
│  Credentials    │
│  Username: pass │
└──────┬──────────┘
       │
       │ 1. Format: "username: password"
       ↓
┌─────────────────┐
│  Frontend        │
│  Send to API     │
└──────┬──────────┘
       │
       │ 2. POST with credentials
       ↓
┌─────────────────┐
│  Backend        │
│  encrypt_credentials()│
└──────┬──────────┘
       │
       │ 3. Derive key from SECRET_KEY
       │    Use Fernet encryption
       ↓
┌─────────────────┐
│  Encrypted      │
│  Credentials    │
│  (Base64)       │
└──────┬──────────┘
       │
       │ 4. Store in database
       ↓
┌─────────────────┐
│  PostgreSQL     │
│  (Encrypted)    │
└─────────────────┘

When Displaying:
       │
       │ 5. Retrieve from DB
       ↓
┌─────────────────┐
│  decrypt_credentials()│
└──────┬──────────┘
       │
       │ 6. Decrypt using same key
       ↓
┌─────────────────┐
│  Display to User│
│  (Plain text)   │
└─────────────────┘
```

---

## 7. Role-Based Access Control Flow

```
┌─────────────┐
│   Request   │
│  to API     │
└──────┬──────┘
       │
       │ 1. Include JWT token
       │    Authorization: Bearer {token}
       ↓
┌─────────────────┐
│  FastAPI        │
│  Middleware     │
└──────┬──────────┘
       │
       │ 2. Extract token
       │    Decode JWT
       ↓
┌─────────────────┐
│  Verify Token   │
│  - Signature    │
│  - Expiration   │
└──────┬──────────┘
       │
       │ 3. Extract user role
       │    from token payload
       ↓
┌─────────────────┐
│  Check Route    │
│  Protection     │
└──────┬──────────┘
       │
       ├──────────────┬──────────────┐
       │              │              │
       ↓              ↓              ↓
┌──────────┐  ┌──────────┐  ┌──────────┐
│  Public  │  │  User    │  │  Admin   │
│  Route   │  │  Route   │  │  Route   │
└────┬─────┘  └────┬─────┘  └────┬─────┘
     │             │              │
     │             │              │
     │      ┌──────┴──────┐        │
     │      │  Check Role│        │
     │      └──────┬──────┘        │
     │             │              │
     │      ┌──────┴──────┐        │
     │      │  ADMIN?     │        │
     │      └──────┬──────┘        │
     │             │              │
     │      ┌──────┴──────┐        │
     │      │  Allow/Deny │        │
     │      └─────────────┘        │
     │                             │
     └─────────────────────────────┘
                   │
                   ↓
         ┌─────────────────┐
         │  Execute Route  │
         │  or Return 403  │
         └─────────────────┘
```

---

## 8. Complete Request-Response Cycle

```
┌─────────────┐
│   Browser   │
│  (React)    │
└──────┬──────┘
       │
       │ 1. User Action
       │    (Click, Submit, etc.)
       ↓
┌─────────────────┐
│  React Component│
│  Event Handler  │
└──────┬──────────┘
       │
       │ 2. Prepare Request
       │    - URL
       │    - Method
       │    - Headers (Auth)
       │    - Body (if POST/PUT)
       ↓
┌─────────────────┐
│  Axios Client   │
│  Interceptor    │
│  - Add token    │
│  - Handle errors│
└──────┬──────────┘
       │
       │ 3. HTTP Request
       │    GET/POST/PUT/DELETE
       ↓
┌─────────────────┐
│  FastAPI        │
│  Backend        │
└──────┬──────────┘
       │
       │ 4. Request Processing
       │    - Validate token
       │    - Check permissions
       │    - Process business logic
       ↓
┌─────────────────┐
│  Database       │
│  Query/Update   │
└──────┬──────────┘
       │
       │ 5. Return Data
       ↓
┌─────────────────┐
│  FastAPI        │
│  Response       │
│  (JSON)         │
└──────┬──────────┘
       │
       │ 6. HTTP Response
       │    Status: 200/400/401/etc
       ↓
┌─────────────────┐
│  Axios          │
│  Response Handler│
└──────┬──────────┘
       │
       │ 7. Update State
       │    - Set data
       │    - Show loading
       │    - Handle errors
       ↓
┌─────────────────┐
│  React          │
│  Re-render      │
│  UI Update      │
└─────────────────┘
```

---

## 9. Error Handling Flow

```
┌─────────────┐
│   Request   │
│  Fails      │
└──────┬──────┘
       │
       ├──────────────┬──────────────┬──────────────┐
       │              │              │              │
       ↓              ↓              ↓              ↓
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│ Network  │  │  401     │  │  403     │  │  500     │
│  Error   │  │ Unauthorized│ Forbidden │  │ Server   │
│          │  │          │            │  │  Error    │
└────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘
     │             │              │              │
     │             │              │              │
     └─────────────┴──────────────┴──────────────┘
                   │
                   ↓
         ┌─────────────────┐
         │  Axios Interceptor│
         │  Error Handler    │
         └──────┬────────────┘
                │
                ├──────────────┬──────────────┐
                │              │              │
                ↓              ↓              ↓
         ┌──────────┐  ┌──────────┐  ┌──────────┐
         │  Show    │  │ Redirect │  │  Show   │
         │  Error   │  │  to     │  │  Error  │
         │  Toast   │  │  Login  │  │  Message│
         └──────────┘  └──────────┘  └──────────┘
```

---

## 10. Database Schema Relationships

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (UUID) PK    │
│ username (UNIQUE)│
│ password_hash   │
│ role (ADMIN/USER)│
│ created_at      │
└─────────────────┘

┌─────────────────┐
│  applications   │
├─────────────────┤
│ id (UUID) PK    │
│ name            │
│ description     │
│ app_url         │
│ demo_video_url  │
│ health_check_url│
│ login_credentials│
│   (encrypted)   │
│ status          │
│   (RUNNING/DOWN │
│    /MAINTENANCE)│
│ environment     │
│   (PROD/DEV)    │
│ last_checked_at │
│ created_at      │
└─────────────────┘

Note: No foreign key relationship
      Applications are independent
      Users are independent
```

---

*These diagrams help visualize the complete system flow and data movement.*
