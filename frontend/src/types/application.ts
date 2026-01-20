// Application Status enum (matches backend)
export type ApplicationStatus = "RUNNING" | "DOWN" | "MAINTENANCE";

// Environment enum (matches backend)
export type Environment = "PROD" | "DEV";

// Main Application type (matches backend ApplicationResponse)
export interface Application {
  id: string;  // UUID from backend
  name: string;
  description: string | null;
  app_url: string;  // URL string
  demo_video_url: string | null;
  login_credentials: string | null;
  health_check_url: string;
  status: ApplicationStatus;
  environment: Environment | null;
  last_checked_at: string | null;  // ISO datetime string
}

// Filter parameters for API calls
export interface ApplicationFilters {
  search?: string;
  status?: ApplicationStatus;
  environment?: Environment;
  page?: number;
  limit?: number;
}

// Pagination response from API
export interface PaginatedApplications {
  applications: Application[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}