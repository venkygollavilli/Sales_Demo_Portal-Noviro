from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from app.services.health_check import check_application_health

from app.deps import get_db, get_current_user, require_admin
from app.models.application import Application
from app.schemas.application import ApplicationCreate, ApplicationResponse, ApplicationUpdate
from app.core.security import encrypt_credentials, decrypt_credentials

import logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/applications", tags=["Applications"])

@router.post("/", response_model=ApplicationResponse)
def create_application(
       data: ApplicationCreate,
       db: Session = Depends(get_db),
       admin=Depends(require_admin)
   ):
       logger.info(f"Creating application: {data.name}")
       try:
           # Encrypt login credentials before storing
           encrypted_credentials = encrypt_credentials(data.login_credentials) if data.login_credentials else None
           
           app = Application(
               name=data.name,
               description=data.description,
               app_url=str(data.app_url),  # Convert HttpUrl to string
               demo_video_url=str(data.demo_video_url) if data.demo_video_url else None,  # Convert HttpUrl to string
               login_credentials=encrypted_credentials,
               health_check_url=str(data.health_check_url),  # Convert HttpUrl to string
               environment=data.environment.value if data.environment else None,  # Convert enum to string
           )
           db.add(app)
           db.commit()
           db.refresh(app)
           logger.info(f"Application created successfully: {app.id}")
           
           # Decrypt credentials before returning
           if app.login_credentials:
               app.login_credentials = decrypt_credentials(app.login_credentials)
           return app
       except Exception as e:
           db.rollback()
           logger.error(f"Failed to create application: {str(e)}")
           raise HTTPException(status_code=500, detail="Failed to create application")


@router.get("/", response_model=dict)
def list_applications(
    search: str | None = None,
    status: str | None = None,
    environment: str | None = None,
    page: int = 1,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    logger.info(f"Listing applications - search: {search}, status: {status}, environment: {environment}")
    query = db.query(Application)
    
    # Search by name or description
    if search:
        # Sanitize search input
        search_clean = search.strip()[:100]  # Limit search length
        query = query.filter(
            (Application.name.ilike(f"%{search_clean}%")) |
            (Application.description.ilike(f"%{search_clean}%"))
        )
    
    # Filter by status
    if status:
        query = query.filter(Application.status == status.upper())
    
    # Filter by environment
    if environment:
        query = query.filter(Application.environment == environment.upper())
    
    # Get total count for pagination
    total = query.count()

    # Apply pagination
    applications = query.offset((page - 1) * limit).limit(limit).all()

    logger.info(f"Found {total} total applications, returning page {page} with {len(applications)} items")

    # Decrypt credentials for all applications and convert to response models
    application_responses = []
    for app in applications:
        # Decrypt credentials before creating response
        decrypted_credentials = decrypt_credentials(app.login_credentials) if app.login_credentials else None
        
        # Create response model from SQLAlchemy model using from_attributes
        app_dict = {
            "id": app.id,
            "name": app.name,
            "description": app.description,
            "app_url": app.app_url,
            "demo_video_url": app.demo_video_url,
            "login_credentials": decrypted_credentials,
            "health_check_url": app.health_check_url,
            "status": app.status,
            "environment": app.environment,
            "last_checked_at": app.last_checked_at
        }
        app_response = ApplicationResponse(**app_dict)
        application_responses.append(app_response)

    return {
        "applications": application_responses,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit  # Ceiling division
    }

@router.get("/{app_id}", response_model=ApplicationResponse)
def get_application_details(
    app_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    logger.info(f"Fetching application details: {app_id}")
    application = db.query(Application).filter(Application.id == app_id).first()
    
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Decrypt credentials before returning
    if application.login_credentials:
        application.login_credentials = decrypt_credentials(application.login_credentials)
    
    return application

@router.post("/{app_id}/refresh", response_model=ApplicationResponse)
def refresh_application_status(
       app_id: UUID,
       db: Session = Depends(get_db),
       current_user=Depends(get_current_user)
   ):
       logger.info(f"Refreshing status for application: {app_id}")
       application = db.query(Application).filter(Application.id == app_id).first()
       
       if not application:
           raise HTTPException(status_code=404, detail="Application not found")
       
       try:
           # Use fast_mode=True for manual refresh to meet BRD requirement (< 1 second)
           check_application_health(application, fast_mode=True)
           db.commit()
           db.refresh(application)
           logger.info(f"Status refreshed for {application.name}: {application.status}")
           
           # Decrypt credentials before returning
           if application.login_credentials:
               application.login_credentials = decrypt_credentials(application.login_credentials)
           
           return application
       except Exception as e:
           db.rollback()
           logger.error(f"Failed to refresh status: {str(e)}")
           raise HTTPException(status_code=500, detail="Failed to refresh application status")

@router.put("/{app_id}", response_model=ApplicationResponse)
def update_application(
       app_id: UUID,
       data: ApplicationUpdate,
       db: Session = Depends(get_db),
       admin=Depends(require_admin)
   ):
       logger.info(f"Updating application: {app_id}")
       app = db.query(Application).filter(Application.id == app_id).first()
       if not app:
           raise HTTPException(status_code=404, detail="Application not found")
       
       try:
           update_data = data.model_dump(exclude_unset=True)
           # Convert HttpUrl objects to strings
           for field in ['app_url', 'demo_video_url', 'health_check_url']:
               if field in update_data and update_data[field] is not None:
                   update_data[field] = str(update_data[field])
           
           # Encrypt login credentials if provided
           if 'login_credentials' in update_data and update_data['login_credentials'] is not None:
               update_data['login_credentials'] = encrypt_credentials(update_data['login_credentials'])
           
           # Convert enum to string value
           if 'environment' in update_data and update_data['environment'] is not None:
               if hasattr(update_data['environment'], 'value'):
                   update_data['environment'] = update_data['environment'].value
           
           if 'status' in update_data and update_data['status'] is not None:
               if hasattr(update_data['status'], 'value'):
                   update_data['status'] = update_data['status'].value
           
           for field, value in update_data.items():
               setattr(app, field, value)
           
           db.commit()
           db.refresh(app)
           logger.info(f"Application updated successfully: {app_id}")
           
           # Decrypt credentials before returning
           if app.login_credentials:
               app.login_credentials = decrypt_credentials(app.login_credentials)
           
           return app
       except Exception as e:
           db.rollback()
           logger.error(f"Failed to update application: {str(e)}")
           raise HTTPException(status_code=500, detail="Failed to update application")

@router.delete("/{app_id}")
def delete_application(
       app_id: UUID,
       db: Session = Depends(get_db),
       admin=Depends(require_admin)
   ):
       logger.info(f"Deleting application: {app_id}")
       app = db.query(Application).filter(Application.id == app_id).first()
       if not app:
           raise HTTPException(status_code=404, detail="Application not found")
       
       try:
           db.delete(app)
           db.commit()
           logger.info(f"Application deleted successfully: {app_id}")
           return {"message": "Application deleted successfully"}
       except Exception as e:
           db.rollback()
           logger.error(f"Failed to delete application: {str(e)}")
           raise HTTPException(status_code=500, detail="Failed to delete application")