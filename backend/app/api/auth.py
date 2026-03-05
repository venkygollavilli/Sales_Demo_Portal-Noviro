from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from datetime import timedelta
from uuid import UUID

from app.schemas.user import UserCreate, UserResponse
from app.core.security import hash_password
from app.deps import require_admin, get_db, check_rate_limit
from app.models.user import User
from app.models.enums import UserRole
from app.schemas.user import LoginRequest
from app.core.security import verify_password, create_access_token
import logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login")
def login(
    data: LoginRequest,
    db: Session = Depends(get_db),
    _: bool = Depends(check_rate_limit(times=5, seconds=60))  # 5 attempts per minute
):
    # 1. Fetch user
    logger.info("Login attempt received")
    user = db.query(User).filter(User.username == data.username).first()

    # 2. Validate credentials
    if not user or not verify_password(data.password, user.password_hash):
        logger.warning("Invalid login attempt")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

    # 3. Create JWT token
    access_token = create_access_token(
        data={
            "sub": user.username,
            "role": user.role
        },
        expires_delta=timedelta(minutes=60)
    )

    # 4. Return token and user info
    logger.info(f"User logged in successfully: {user.username}")
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(user.id),  # Convert UUID to string
            "username": user.username,
            "role": user.role
        }
    }

@router.post("/register", response_model=UserResponse, dependencies=[Depends(require_admin)])
def register_user(data: UserCreate, db: Session = Depends(get_db)):
    logger.info(f"Registering new user: {data.username}")
    
    # Check if user exists
    if db.query(User).filter(User.username == data.username).first():
        logger.warning(f"Username already exists: {data.username}")
        raise HTTPException(status_code=400, detail="Username already exists")
    
    try:
        user = User(
            username=data.username,
            password_hash=hash_password(data.password),
            role=data.role.value  # Use enum value
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        logger.info(f"User created successfully: {data.username}")
        return user
    except Exception as e:
        db.rollback()
        logger.error(f"Failed to create user: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create user")

@router.get("/users", response_model=list[UserResponse], dependencies=[Depends(require_admin)])
def list_users(db: Session = Depends(get_db)):
    logger.info("Listing all users")
    return db.query(User).all()

@router.delete("/users/{user_id}")
def delete_user(
    user_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    """
    Delete a user by ID.
    Prevents deletion of the last admin user in the system.
    """
    logger.info(f"Deleting user: {user_id}")
    
    # Find the user to delete
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        logger.warning(f"User not found: {user_id}")
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent deleting the last admin
    if user.role == UserRole.ADMIN.value:
        admin_count = db.query(User).filter(User.role == UserRole.ADMIN.value).count()
        if admin_count <= 1:
            logger.warning(f"Cannot delete last admin user: {user.username}")
            raise HTTPException(
                status_code=400,
                detail="Cannot delete the last admin user. At least one admin must exist."
            )
    
    try:
        username = user.username
        user_id_str = str(user_id)
        db.delete(user)
        db.commit()
        logger.info(f"User deleted successfully: {username} (ID: {user_id_str})")
        return {"message": f"User {username} deleted successfully"}
    except Exception as e:
        db.rollback()
        logger.error(f"Failed to delete user {user_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete user")