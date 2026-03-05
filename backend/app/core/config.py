import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL")
    SECRET_KEY: str = os.getenv("SECRET_KEY")
    # Ensure localhost:5173 (Vite default) is always included
    _default_origins = "http://localhost:3000,http://localhost:8080,http://localhost:5173"
    _env_origins = os.getenv("ALLOWED_ORIGINS", _default_origins)
    # Merge to ensure localhost:5173 is included even if env var is set
    _origin_list = [o.strip() for o in _env_origins.split(",") if o.strip()]
    if "http://localhost:5173" not in _origin_list:
        _origin_list.append("http://localhost:5173")
    ALLOWED_ORIGINS: str = ",".join(_origin_list)
    HEALTH_CHECK_TIMEOUT: int = int(os.getenv("HEALTH_CHECK_TIMEOUT", "5"))
    # Fast timeout for manual refresh (BRD requirement: < 1 second)
    MANUAL_REFRESH_TIMEOUT: int = int(os.getenv("MANUAL_REFRESH_TIMEOUT", "1"))

    @classmethod
    def validate(cls):
        """Check if required settings are present"""
        if not cls.DATABASE_URL:
            raise ValueError("DATABASE_URL environment variable is not set")
        if not cls.SECRET_KEY:
            raise ValueError("SECRET_KEY environment variable is not set")

settings = Settings()
settings.validate()  # This will raise an error if variables are missing