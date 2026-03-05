import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  timeout: 10000, // 10 second timeout to prevent hanging requests
});

// Request interceptor - add token to requests (except login)
api.interceptors.request.use(
  (config) => {
    // Don't add token to login endpoint
    if (config.url?.includes("/auth/login")) {
      return config;
    }
    
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // Handle request errors
    return Promise.reject(error);
  }
);

// Response interceptor - handle 401 errors globally
api.interceptors.response.use(
  (response) => {
    // If request succeeds, return response as-is
    return response;
  },
  (error) => {
    // Handle errors
    // Check for network errors first (no response means network issue)
    if (!error.response) {
      // Network error or timeout
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.error("Request timeout:", error);
      } else {
        console.error("Network error:", error);
      }
      return Promise.reject(error);
    }
    
    if (error.response?.status === 401) {
      // Don't redirect if it's a login error (user entered wrong credentials)
      if (error.config?.url?.includes("/auth/login")) {
        // Just return the error for login component to handle
        return Promise.reject(error);
      }
      
      // Token expired or invalid for other endpoints
      // Clear storage and redirect to login
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      
      // Only redirect if not already on login page
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    
    // Return error so components can handle it
    return Promise.reject(error);
  }
);

export default api;