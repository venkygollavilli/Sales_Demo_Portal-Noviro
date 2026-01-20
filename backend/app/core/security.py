import os
import base64
from datetime import datetime, timedelta, timezone
from jose import jwt
from passlib.context import CryptContext
from cryptography.fernet import Fernet
from app.core.config import settings

# Configuration
SECRET_KEY = settings.SECRET_KEY
if not SECRET_KEY:
    raise ValueError("SECRET_KEY environment variable is not set")

ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 60))

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Credential encryption key - derive from SECRET_KEY
# Use first 32 bytes of SECRET_KEY, base64 encode it for Fernet
def _get_encryption_key() -> bytes:
    """Derive encryption key from SECRET_KEY for Fernet."""
    key_material = SECRET_KEY.encode()[:32].ljust(32, b'0')  # Pad to 32 bytes
    return base64.urlsafe_b64encode(key_material)

_fernet = Fernet(_get_encryption_key())

def encrypt_credentials(credentials: str) -> str:
    """Encrypt login credentials before storing in database."""
    if not credentials:
        return credentials
    try:
        encrypted = _fernet.encrypt(credentials.encode())
        return encrypted.decode()
    except Exception as e:
        # Log error but don't crash - return original if encryption fails
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Failed to encrypt credentials: {str(e)}")
        return credentials

def decrypt_credentials(encrypted_credentials: str | None) -> str | None:
    """Decrypt login credentials when retrieving from database."""
    if not encrypted_credentials:
        return encrypted_credentials
    
    # Check if the string looks like a Fernet token (base64 encoded, starts with specific pattern)
    # Fernet tokens are always base64url encoded and have a specific length
    # If it doesn't look encrypted, return as-is (legacy plain text data)
    try:
        # Fernet tokens are base64url encoded and typically 44+ characters
        # Quick check: if it's too short or doesn't look like base64, it's probably plain text
        if len(encrypted_credentials) < 44:
            # Too short to be a Fernet token, likely plain text
            return encrypted_credentials
        
        # Try to decode as base64url to see if it's a valid Fernet token
        # Fernet tokens are always valid base64url
        try:
            base64.urlsafe_b64decode(encrypted_credentials)
        except Exception:
            # Not valid base64url, likely plain text
            return encrypted_credentials
        
        # Looks like it might be encrypted, try to decrypt
        decrypted = _fernet.decrypt(encrypted_credentials.encode())
        return decrypted.decode()
    except Exception:
        # Decryption failed - this is likely legacy plain text data
        # Return as-is without logging (to reduce noise in logs)
        # The data will be encrypted on next update
        return encrypted_credentials

def hash_password(password: str) -> str:
    """Encodes a plain text password into a hash."""
    return pwd_context.hash(password)

def verify_password(password: str, password_hash: str) -> bool:
    """Checks if a plain text password matches the stored hash."""
    return pwd_context.verify(password, password_hash)

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    """Generates a JWT token for user authentication."""
    to_encode = data.copy()
    now = datetime.now(timezone.utc)
    expire = now + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({
        "exp": expire,
        "iat": now  # Issued at time
    })
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)