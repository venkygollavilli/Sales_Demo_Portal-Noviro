from enum import Enum

class ApplicationStatus(str, Enum):
    RUNNING = "RUNNING"
    DOWN = "DOWN"
    MAINTENANCE = "MAINTENANCE"

class UserRole(str, Enum):
    ADMIN = "ADMIN"
    USER = "USER"

class Environment(str, Enum):
    PROD = "PROD"
    DEV = "DEV"