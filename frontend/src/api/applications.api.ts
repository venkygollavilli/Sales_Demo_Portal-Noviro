import api from "./axios";
import type { Application, ApplicationFilters, PaginatedApplications } from "../types/application";

/**
 * Fetch all applications with optional filters and pagination
 * @param filters - Search, status, environment, page, and limit filters
 * @returns Promise with paginated applications
 */
export const getApplications = async (
  filters?: ApplicationFilters
): Promise<PaginatedApplications> => {
  // Build query parameters as an object
  const params: Record<string, string> = {};

  if (filters?.search) {
    params.search = filters.search;
  }
  if (filters?.status) {
    params.status = filters.status;
  }
  if (filters?.environment) {
    params.environment = filters.environment;
  }
  if (filters?.page) {
    params.page = filters.page.toString();
  }
  if (filters?.limit) {
    params.limit = filters.limit.toString();
  }

  // Make API call - query params are automatically added
  const response = await api.get<PaginatedApplications>("/applications", {
    params: Object.keys(params).length > 0 ? params : undefined
  });

  return response.data;
};

/**
 * Fetch a single application by ID
 * @param id - Application UUID
 * @returns Promise with application data
 */
export const getApplicationById = async (id: string): Promise<Application> => {
  const response = await api.get<Application>(`/applications/${id}`);
  return response.data;
};

/**
 * Refresh application status manually
 * @param id - Application UUID
 * @returns Promise with updated application
 */
export const refreshApplicationStatus = async (id: string): Promise<Application> => {
  const response = await api.post<Application>(`/applications/${id}/refresh`);
  return response.data;
};

// Admin API Types
export interface ApplicationCreatePayload {
  name: string;
  description?: string;
  app_url: string;
  demo_video_url?: string;
  health_check_url: string;
  environment?: "PROD" | "DEV";
  login_credentials?: string;
}

export interface ApplicationUpdatePayload {
  name?: string;
  description?: string;
  app_url?: string;
  demo_video_url?: string;
  health_check_url?: string;
  environment?: "PROD" | "DEV";
  login_credentials?: string;
  status?: "RUNNING" | "DOWN" | "MAINTENANCE";
}

/**
 * Create a new application (Admin only)
 * @param data - Application data
 * @returns Promise with created application
 */
export const createApplication = async (
  data: ApplicationCreatePayload
): Promise<Application> => {
  const response = await api.post<Application>("/applications", data);
  return response.data;
};

/**
 * Update an existing application (Admin only)
 * @param id - Application UUID
 * @param data - Updated application data
 * @returns Promise with updated application
 */
export const updateApplication = async (
  id: string,
  data: ApplicationUpdatePayload
): Promise<Application> => {
  const response = await api.put<Application>(`/applications/${id}`, data);
  return response.data;
};

/**
 * Delete an application (Admin only)
 * @param id - Application UUID
 * @returns Promise with success message
 */
export const deleteApplication = async (id: string): Promise<void> => {
  await api.delete(`/applications/${id}`);
};