from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from jose import jwt, JWTError
from time import time
from collections import defaultdict
from app.models.enums import UserRole

from app.database import SessionLocal
from app.models.user import User
from app.core.security import SECRET_KEY, ALGORITHM

security = HTTPBearer()

# Simple in-memory rate limiting (for production, use Redis)
_rate_limit_store = defaultdict(list)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if not username:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    return user

def require_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required"
        )
    return current_user

def check_rate_limit(times: int = 5, seconds: int = 60):
    """
    Rate limiting dependency for FastAPI.
    For production, use Redis-based rate limiting.
    """
    def rate_limit_dependency(request: Request):
        # Skip rate limiting for OPTIONS requests (CORS preflight)
        if request.method == "OPTIONS":
            return True
            
        # Get client IP
        client_ip = request.client.host if request.client else "unknown"
        
        # Clean old entries
        current_time = time()
        _rate_limit_store[client_ip] = [
            t for t in _rate_limit_store[client_ip] 
            if current_time - t < seconds
        ]
        
        # Check rate limit
        if len(_rate_limit_store[client_ip]) >= times:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Rate limit exceeded: {times} requests per {seconds} seconds"
            )
        
        # Add current request
        _rate_limit_store[client_ip].append(current_time)
        return True
    
    return rate_limit_dependency
