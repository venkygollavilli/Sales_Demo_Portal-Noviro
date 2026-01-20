import requests
from datetime import datetime, timezone
from app.core.config import settings
from app.models.enums import ApplicationStatus
import time

import logging
logger = logging.getLogger(__name__)

def check_application_health(application, max_retries: int = 2, fast_mode: bool = False):
    """
    Check application health with retry logic.
    
    Args:
        application: Application model instance
        max_retries: Maximum number of retry attempts (default: 2)
        fast_mode: If True, use fast timeout (1s) and no retries for manual refresh (default: False)
    """
    # For fast mode (manual refresh), disable retries and use fast timeout
    if fast_mode:
        max_retries = 0
        timeout = settings.MANUAL_REFRESH_TIMEOUT
        logger.info(f"Fast mode: Checking health for {application.name} at {application.health_check_url} (timeout: {timeout}s)")
    else:
        timeout = settings.HEALTH_CHECK_TIMEOUT
        logger.info(f"Checking health for {application.name} at {application.health_check_url} (attempt 1/{max_retries + 1}, timeout: {timeout}s)")
    
    last_exception = None
    
    for attempt in range(max_retries + 1):
        try:
            if not fast_mode:
                logger.info(f"Checking health for {application.name} at {application.health_check_url} (attempt {attempt + 1}/{max_retries + 1})")
            
            # Make request with timeout and allow redirects
            response = requests.get(
                application.health_check_url,
                timeout=timeout,
                allow_redirects=True,
                verify=True,  # Verify SSL certificates
                headers={'User-Agent': 'Sales-Demo-Portal-Health-Check/1.0'}  # Add user-agent
            )
            
            logger.debug(f"Response received: status={response.status_code}, url={response.url}")
            
            # Only mark as RUNNING if status code is exactly 200
            if response.status_code == 200:
                # Additional check: Verify response is from expected domain
                from urllib.parse import urlparse
                requested_domain = urlparse(application.health_check_url).netloc.lower()
                response_domain = urlparse(response.url).netloc.lower()
                
                # Normalize domains (remove www. and port numbers)
                requested_base = requested_domain.replace('www.', '').split(':')[0]
                response_base = response_domain.replace('www.', '').split(':')[0]
                
                # Check if domains match (allowing for subdomains and redirects within same domain)
                if requested_base == response_base or requested_base.endswith('.' + response_base) or response_base.endswith('.' + requested_base):
                    application.status = ApplicationStatus.RUNNING.value
                    logger.info(f"{application.name} is RUNNING (status: {response.status_code}, final_url: {response.url})")
                    break  # Success, exit retry loop
                else:
                    # Response from completely different domain - likely an error page or DNS hijack
                    application.status = ApplicationStatus.DOWN.value
                    logger.warning(f"{application.name} returned 200 but from unexpected domain. Requested: {requested_domain}, Got: {response_domain}")
                    break  # Don't retry for domain mismatch
            else:
                application.status = ApplicationStatus.DOWN.value
                logger.warning(f"{application.name} returned status {response.status_code}")
                if not fast_mode and attempt < max_retries:
                    time.sleep(1)  # Wait before retry
                else:
                    break  # Max retries reached or fast mode
                
        except requests.exceptions.Timeout as e:
            last_exception = e
            if not fast_mode and attempt < max_retries:
                logger.warning(f"Health check timeout for {application.name}, retrying...")
                time.sleep(1)  # Wait before retry
            else:
                application.status = ApplicationStatus.DOWN.value
                if fast_mode:
                    logger.warning(f"Health check timeout for {application.name} (fast mode, no retry): {str(e)}")
                else:
                    logger.error(f"Health check timeout for {application.name} after {max_retries + 1} attempts: {str(e)}")
        except requests.exceptions.ConnectionError as e:
            last_exception = e
            if not fast_mode and attempt < max_retries:
                logger.warning(f"Connection error for {application.name}, retrying...")
                time.sleep(1)  # Wait before retry
            else:
                application.status = ApplicationStatus.DOWN.value
                if fast_mode:
                    logger.warning(f"Connection error for {application.name} (fast mode, no retry): {type(e).__name__} - {str(e)}")
                else:
                    logger.error(f"Connection error for {application.name} after {max_retries + 1} attempts: {type(e).__name__} - {str(e)}")
        except requests.exceptions.SSLError as e:
            application.status = ApplicationStatus.DOWN.value
            logger.error(f"SSL error for {application.name}: {str(e)}")
            break  # Don't retry SSL errors
        except requests.exceptions.RequestException as e:
            last_exception = e
            if not fast_mode and attempt < max_retries:
                logger.warning(f"Request error for {application.name}, retrying...")
                time.sleep(1)  # Wait before retry
            else:
                application.status = ApplicationStatus.DOWN.value
                if fast_mode:
                    logger.warning(f"Request error for {application.name} (fast mode, no retry): {type(e).__name__} - {str(e)}")
                else:
                    logger.error(f"Request error for {application.name} after {max_retries + 1} attempts: {type(e).__name__} - {str(e)}")
        except Exception as e:
            application.status = ApplicationStatus.DOWN.value
            logger.error(f"Unexpected error for {application.name}: {type(e).__name__} - {str(e)}", exc_info=True)
            break  # Don't retry unexpected errors
    
    application.last_checked_at = datetime.now(timezone.utc)
    return application.status
