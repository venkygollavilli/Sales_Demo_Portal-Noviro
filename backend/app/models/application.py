from sqlalchemy import Column, String, DateTime, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from app.database import Base
from app.models.enums import ApplicationStatus, Environment

class Application(Base):
    __tablename__ = "applications"
    __table_args__ = (
        Index('idx_app_name', 'name'),
        Index('idx_app_status', 'status'),
        Index('idx_app_environment', 'environment'),
        Index('idx_app_name_desc', 'name', 'description'),
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    description = Column(String(1000))
    app_url = Column(String(500), nullable=False)
    demo_video_url = Column(String(500))
    login_credentials = Column(String(500))
    health_check_url = Column(String(500), nullable=False)
    status = Column(String(20), default=ApplicationStatus.DOWN.value)
    environment = Column(String(10))
    last_checked_at = Column(DateTime)
    created_at = Column(DateTime, server_default=func.now())
