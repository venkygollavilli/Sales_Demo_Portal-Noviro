from pydantic import BaseModel, Field
from pydantic import HttpUrl
from uuid import UUID
from datetime import datetime
from app.models.enums import ApplicationStatus, Environment

class ApplicationCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: str | None = Field(None, max_length=1000)
    app_url: HttpUrl
    demo_video_url: HttpUrl | None = None
    health_check_url: HttpUrl
    environment: Environment | None = None
    login_credentials: str | None = Field(None, max_length=500)

class ApplicationResponse(BaseModel):
    id: UUID
    name: str
    description: str | None
    app_url: HttpUrl
    demo_video_url: HttpUrl | None
    login_credentials: str | None
    health_check_url: HttpUrl
    status: ApplicationStatus
    environment: Environment | None
    last_checked_at: datetime | None

    class Config:
        from_attributes = True

class ApplicationUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = Field(None, max_length=1000)
    app_url: HttpUrl | None = None
    demo_video_url: HttpUrl | None = None
    login_credentials: str | None = Field(None, max_length=500)
    health_check_url: HttpUrl | None = None
    environment: Environment | None = None
    status: ApplicationStatus | None = None
