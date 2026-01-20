from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session
from datetime import datetime

from app.database import SessionLocal
from app.models.application import Application
from app.services.health_check import check_application_health

import logging
logger = logging.getLogger(__name__)

def run_health_checks():
       logger.info("Running automatic health check...")
       
       db: Session = SessionLocal()
       try:
           applications = db.query(Application).all()
           logger.info(f"Checking health for {len(applications)} applications")
           
           for app in applications:
               try:
                   check_application_health(app)
               except Exception as e:
                   logger.error(f"Error checking {app.name}: {str(e)}")
           
           db.commit()
           logger.info("Health check completed successfully")
       except Exception as e:
           db.rollback()
           logger.error(f"Health check batch failed: {str(e)}")
       finally:
           db.close()

def start_scheduler():
    try:
        scheduler = BackgroundScheduler()
        scheduler.add_job(
            run_health_checks,
            "interval",
            hours=3,
            id='health_check_job',
            replace_existing=True
        )
        scheduler.start()
        logger.info("Background scheduler started successfully (health checks every 3 hours)")
    except Exception as e:
        logger.error(f"Failed to start scheduler: {str(e)}", exc_info=True)
        raise
