from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.database import Base, engine
from app.api.applications import router as application_router
from app.api.auth import router as auth_router
from app.services.scheduler import start_scheduler
from app.core.config import settings
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response
import uuid
import os

import logging
import sys
from logging.handlers import RotatingFileHandler

# Create logs directory if it doesn't exist
os.makedirs("logs", exist_ok=True)

# Set up global log record factory to always include request_id
# This ensures background threads (like scheduler) can log without errors
old_factory = logging.getLogRecordFactory()
def record_factory(*args, **kwargs):
    record = old_factory(*args, **kwargs)
    # Default to 'BACKGROUND' for non-HTTP contexts (like scheduler)
    if not hasattr(record, 'request_id'):
        record.request_id = 'BACKGROUND'
    return record
logging.setLogRecordFactory(record_factory)

# Configure logging with file rotation
file_handler = RotatingFileHandler(
    'logs/app.log',
    maxBytes=10485760,  # 10MB
    backupCount=5
)
file_handler.setLevel(logging.INFO)
file_handler.setFormatter(logging.Formatter(
    '%(asctime)s - %(name)s - %(levelname)s - [%(request_id)s] - %(message)s'
))

console_handler = logging.StreamHandler(sys.stdout)
console_handler.setLevel(logging.INFO)
console_handler.setFormatter(logging.Formatter(
    '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
))

logging.basicConfig(
    level=logging.INFO,
    handlers=[file_handler, console_handler]
)
logger = logging.getLogger(__name__)

# Request ID Middleware
class RequestIDMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id
        
        # Override log record factory for this request to use the HTTP request ID
        old_factory = logging.getLogRecordFactory()
        def request_record_factory(*args, **kwargs):
            record = old_factory(*args, **kwargs)
            record.request_id = request_id
            return record
        logging.setLogRecordFactory(request_record_factory)
        
        try:
            response = await call_next(request)
            response.headers["X-Request-ID"] = request_id
            return response
        finally:
            # Restore original factory after request completes
            logging.setLogRecordFactory(old_factory)

app = FastAPI(title="Sales Demo Portal", version="1.0.0")

# CORS Middleware must be added first to handle preflight requests
# Process origins - strip whitespace and filter empty strings
allowed_origins = [origin.strip() for origin in settings.ALLOWED_ORIGINS.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=[
        "Accept",
        "Accept-Language",
        "Content-Language",
        "Content-Type",
        "Authorization",
        "X-Request-ID",
        "X-Requested-With",
    ],
    expose_headers=["*"],
)

# Add request ID middleware after CORS
app.add_middleware(RequestIDMiddleware)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    request_id = getattr(request.state, 'request_id', 'N/A')
    logger.error(f"Unhandled exception [Request ID: {request_id}]: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error",
            "request_id": request_id
        }
    )

@app.get("/health")
def health_check():
    """Health check endpoint for monitoring"""
    try:
        # Test database connection
        from app.database import SessionLocal
        db = SessionLocal()
        try:
            db.execute(text("SELECT 1")).fetchone()
            db_status = "connected"
        except Exception as db_error:
            db_status = f"error: {str(db_error)}"
            raise
        finally:
            db.close()
        
        return {
            "status": "healthy",
            "service": "Sales Demo Portal API",
            "database": db_status
        }
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "service": "Sales Demo Portal API",
                "database": "disconnected",
                "error": str(e)
            }
        )

app.include_router(application_router, prefix="/api")
app.include_router(auth_router, prefix="/api")

@app.on_event("startup")
def startup_event():
    try:
        start_scheduler()
        logger.info("Scheduler started successfully")
    except Exception as e:
        logger.error(f"Failed to start scheduler: {str(e)}", exc_info=True)
        # Don't crash the app if scheduler fails

@app.get("/")
def root():
    return {"message": "Sales Demo Portal API", "version": "1.0.0", "status": "running"}
