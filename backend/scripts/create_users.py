"""
User Management Script
Creates initial admin and regular users for the Sales Demo Portal
"""
import sys
from pathlib import Path

# Add parent directory to path to import app modules
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.database import SessionLocal
from app.models.user import User
from app.models.enums import UserRole
from app.core.security import hash_password


def create_user(username: str, password: str, role: UserRole, db):
    """Create or update a user"""
    existing_user = db.query(User).filter(User.username == username).first()
    
    if existing_user:
        print(f"⚠️  User '{username}' already exists. Updating password...")
        existing_user.password_hash = hash_password(password)
        existing_user.role = role.value  # Update role in case it changed
        db.commit()
        print(f"✅ User '{username}' password updated successfully!")
        return existing_user
    else:
        new_user = User(
            username=username,
            password_hash=hash_password(password),
            role=role.value
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        print(f"✅ User '{username}' created successfully!")
        return new_user


def main():
    """Main function to create default users"""
    db = SessionLocal()
    
    try:
        print("=" * 50)
        print("Creating default users for Sales Demo Portal")
        print("=" * 50)
        
        # Create admin user
        admin = create_user(
            username="admin",
            password="Admin123!",
            role=UserRole.ADMIN,
            db=db
        )
        
        # Create regular user
        user1 = create_user(
            username="user1",
            password="User123!",
            role=UserRole.USER,
            db=db
        )
        
        print("\n" + "=" * 50)
        print("Summary:")
        print("=" * 50)
        print(f"Admin User:")
        print(f"  Username: {admin.username}")
        print(f"  Password: Admin123!")
        print(f"  Role: {admin.role}")
        print(f"\nRegular User:")
        print(f"  Username: {user1.username}")
        print(f"  Password: User123!")
        print(f"  Role: {user1.role}")
        print("=" * 50)
        print("\n✅ All users created/updated successfully!")
        
    except Exception as e:
        db.rollback()
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()