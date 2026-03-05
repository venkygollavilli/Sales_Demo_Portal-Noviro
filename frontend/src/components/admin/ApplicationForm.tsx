import { useState, useEffect } from "react";
import type { Application } from "../../types/application";

interface ApplicationFormProps {
  initialData?: Application | null;
  onSubmit: (data: ApplicationFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export interface ApplicationFormData {
  name: string;
  description: string;
  app_url: string;
  demo_video_url: string;
  health_check_url: string;
  environment: "PROD" | "DEV" | "";
  login_username: string;
  login_password: string;
  login_credentials: string;
  status?: "RUNNING" | "DOWN" | "MAINTENANCE";
}

export default function ApplicationForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: ApplicationFormProps) {
  const [formData, setFormData] = useState<ApplicationFormData>({
    name: "",
    description: "",
    app_url: "",
    demo_video_url: "",
    health_check_url: "",
    environment: "",
    login_username: "",
    login_password: "",
    login_credentials: "",
    status: undefined,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ApplicationFormData, string>>>({});

  // Populate form if editing
  useEffect(() => {
    if (initialData) {
      // Parse login credentials if they exist (format: "username: password")
      let username = "";
      let password = "";
      if (initialData.login_credentials) {
        const parts = initialData.login_credentials.split(":");
        if (parts.length >= 2) {
          username = parts[0].trim();
          password = parts.slice(1).join(":").trim();
        }
      }

      setFormData({ // eslint-disable-line react-hooks/set-state-in-effect
        name: initialData.name,
        description: initialData.description || "",
        app_url: initialData.app_url,
        demo_video_url: initialData.demo_video_url || "",
        health_check_url: initialData.health_check_url,
        environment: initialData.environment || "",
        login_username: username,
        login_password: password,
        login_credentials: initialData.login_credentials || "",
        status: initialData.status,
      });
    }
  }, [initialData]);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ApplicationFormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.app_url.trim()) {
      newErrors.app_url = "Application URL is required";
    } else if (!isValidUrl(formData.app_url)) {
      newErrors.app_url = "Please enter a valid URL";
    }

    if (!formData.health_check_url.trim()) {
      newErrors.health_check_url = "Health Check URL is required";
    } else if (!isValidUrl(formData.health_check_url)) {
      newErrors.health_check_url = "Please enter a valid URL";
    }

    if (formData.demo_video_url && !isValidUrl(formData.demo_video_url)) {
      newErrors.demo_video_url = "Please enter a valid URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Prepare data for API (remove empty strings, convert to proper format)
    const submitData: {
      name: string;
      app_url: string;
      health_check_url: string;
      description?: string;
      demo_video_url?: string;
      environment?: "PROD" | "DEV";
      login_credentials?: string;
      status?: "RUNNING" | "DOWN" | "MAINTENANCE";
    } = {
      name: formData.name.trim(),
      app_url: formData.app_url.trim(),
      health_check_url: formData.health_check_url.trim(),
    };

    if (formData.description.trim()) {
      submitData.description = formData.description.trim();
    }

    if (formData.demo_video_url.trim()) {
      submitData.demo_video_url = formData.demo_video_url.trim();
    }

    if (formData.environment) {
      submitData.environment = formData.environment;
    }

    // Combine username and password into login_credentials format
    if (formData.login_username.trim() || formData.login_password.trim()) {
      const username = formData.login_username.trim();
      const password = formData.login_password.trim();
      if (username || password) {
        submitData.login_credentials = `${username}: ${password}`;
      }
    }

    if (formData.status) {
      submitData.status = formData.status;
    }

    await onSubmit(submitData as ApplicationFormData);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name as keyof ApplicationFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ width: "100%" }}>
      <div style={{ display: "grid", gap: "1.75rem" }}>
        {/* Name */}
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem", 
            fontWeight: "600",
            color: "#374151",
            fontSize: "0.9375rem"
          }}>
            Application Name <span style={{ color: "#ef4444" }}>*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            style={{
              width: "100%",
              padding: "0.75rem",
              border: `1px solid ${errors.name ? "#ef4444" : "#d1d5db"}`,
              borderRadius: "8px",
              fontSize: "0.9375rem",
              color: "#111827",
              backgroundColor: "#ffffff",
              boxSizing: "border-box",
              transition: "border-color 0.15s, box-shadow 0.15s"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#3b82f6";
              e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = errors.name ? "#ef4444" : "#d1d5db";
              e.target.style.boxShadow = "none";
            }}
          />
          {errors.name && (
            <p style={{ 
              color: "#ef4444", 
              fontSize: "0.875rem", 
              marginTop: "0.5rem",
              fontWeight: "500"
            }}>
              {errors.name}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem", 
            fontWeight: "600",
            color: "#374151",
            fontSize: "0.9375rem"
          }}>
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            style={{
              width: "100%",
              padding: "0.75rem",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              resize: "vertical",
              fontSize: "0.9375rem",
              color: "#111827",
              backgroundColor: "#ffffff",
              boxSizing: "border-box",
              fontFamily: "inherit",
              transition: "border-color 0.15s, box-shadow 0.15s"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#3b82f6";
              e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#d1d5db";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>

        {/* Application URL */}
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem", 
            fontWeight: "600",
            color: "#374151",
            fontSize: "0.9375rem"
          }}>
            Application URL <span style={{ color: "#ef4444" }}>*</span>
          </label>
          <input
            type="url"
            name="app_url"
            value={formData.app_url}
            onChange={handleChange}
            placeholder="https://example.com"
            style={{
              width: "100%",
              padding: "0.75rem",
              border: `1px solid ${errors.app_url ? "#ef4444" : "#d1d5db"}`,
              borderRadius: "8px",
              fontSize: "0.9375rem",
              color: "#111827",
              backgroundColor: "#ffffff",
              boxSizing: "border-box",
              transition: "border-color 0.15s, box-shadow 0.15s"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#3b82f6";
              e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = errors.app_url ? "#ef4444" : "#d1d5db";
              e.target.style.boxShadow = "none";
            }}
          />
          {errors.app_url && (
            <p style={{ 
              color: "#ef4444", 
              fontSize: "0.875rem", 
              marginTop: "0.5rem",
              fontWeight: "500"
            }}>
              {errors.app_url}
            </p>
          )}
        </div>

        {/* Demo Video URL */}
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem", 
            fontWeight: "600",
            color: "#374151",
            fontSize: "0.9375rem"
          }}>
            Demo Video URL
          </label>
          <input
            type="url"
            name="demo_video_url"
            value={formData.demo_video_url}
            onChange={handleChange}
            placeholder="https://drive.google.com/..."
            style={{
              width: "100%",
              padding: "0.75rem",
              border: `1px solid ${errors.demo_video_url ? "#ef4444" : "#d1d5db"}`,
              borderRadius: "8px",
              fontSize: "0.9375rem",
              color: "#111827",
              backgroundColor: "#ffffff",
              boxSizing: "border-box",
              transition: "border-color 0.15s, box-shadow 0.15s"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#3b82f6";
              e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = errors.demo_video_url ? "#ef4444" : "#d1d5db";
              e.target.style.boxShadow = "none";
            }}
          />
          {errors.demo_video_url && (
            <p style={{ 
              color: "#ef4444", 
              fontSize: "0.875rem", 
              marginTop: "0.5rem",
              fontWeight: "500"
            }}>
              {errors.demo_video_url}
            </p>
          )}
        </div>

        {/* Health Check URL */}
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem", 
            fontWeight: "600",
            color: "#374151",
            fontSize: "0.9375rem"
          }}>
            Health Check URL <span style={{ color: "#ef4444" }}>*</span>
          </label>
          <input
            type="url"
            name="health_check_url"
            value={formData.health_check_url}
            onChange={handleChange}
            placeholder="https://example.com/health"
            style={{
              width: "100%",
              padding: "0.75rem",
              border: `1px solid ${errors.health_check_url ? "#ef4444" : "#d1d5db"}`,
              borderRadius: "8px",
              fontSize: "0.9375rem",
              color: "#111827",
              backgroundColor: "#ffffff",
              boxSizing: "border-box",
              transition: "border-color 0.15s, box-shadow 0.15s"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#3b82f6";
              e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = errors.health_check_url ? "#ef4444" : "#d1d5db";
              e.target.style.boxShadow = "none";
            }}
          />
          {errors.health_check_url && (
            <p style={{ 
              color: "#ef4444", 
              fontSize: "0.875rem", 
              marginTop: "0.5rem",
              fontWeight: "500"
            }}>
              {errors.health_check_url}
            </p>
          )}
        </div>

        {/* Environment */}
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem", 
            fontWeight: "600",
            color: "#374151",
            fontSize: "0.9375rem"
          }}>
            Environment
          </label>
          <select
            name="environment"
            value={formData.environment}
            onChange={handleChange}
            style={{
              width: "100%",
              padding: "0.75rem",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "0.9375rem",
              color: "#111827",
              backgroundColor: "#ffffff",
              boxSizing: "border-box",
              cursor: "pointer",
              transition: "border-color 0.15s, box-shadow 0.15s"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#3b82f6";
              e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#d1d5db";
              e.target.style.boxShadow = "none";
            }}
          >
            <option value="">Select Environment</option>
            <option value="PROD">Production</option>
            <option value="DEV">Development</option>
          </select>
        </div>

        {/* Login Credentials */}
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.75rem", 
            fontWeight: "600",
            color: "#374151",
            fontSize: "0.9375rem"
          }}>
            Login Credentials
          </label>
          <div 
            className="grid gap-4"
            style={{ 
              gridTemplateColumns: "1fr"
            }}
          >
            <div>
              <label style={{ 
                display: "block", 
                marginBottom: "0.5rem", 
                fontWeight: "500",
                color: "#6b7280",
                fontSize: "0.875rem"
              }}>
                Username
              </label>
              <input
                type="text"
                name="login_username"
                value={formData.login_username}
                onChange={handleChange}
                placeholder="Enter username"
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "0.9375rem",
                  color: "#111827",
                  backgroundColor: "#ffffff",
                  boxSizing: "border-box",
                  transition: "border-color 0.15s, box-shadow 0.15s"
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#d1d5db";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
            <div>
              <label style={{ 
                display: "block", 
                marginBottom: "0.5rem", 
                fontWeight: "500",
                color: "#6b7280",
                fontSize: "0.875rem"
              }}>
                Password
              </label>
              <input
                type="password"
                name="login_password"
                value={formData.login_password}
                onChange={handleChange}
                placeholder="Enter password"
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "0.9375rem",
                  color: "#111827",
                  backgroundColor: "#ffffff",
                  boxSizing: "border-box",
                  transition: "border-color 0.15s, box-shadow 0.15s"
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#d1d5db";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          </div>
        </div>

        {/* Status (only for edit mode) */}
        {initialData && (
          <div>
            <label style={{ 
              display: "block", 
              marginBottom: "0.5rem", 
              fontWeight: "600",
              color: "#374151",
              fontSize: "0.9375rem"
            }}>
              Status
            </label>
            <select
              name="status"
              value={formData.status || ""}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "0.75rem",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                fontSize: "0.9375rem",
                color: "#111827",
                backgroundColor: "#ffffff",
                boxSizing: "border-box",
                cursor: "pointer",
                transition: "border-color 0.15s, box-shadow 0.15s"
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#3b82f6";
                e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#d1d5db";
                e.target.style.boxShadow = "none";
              }}
            >
              <option value="">Select Status</option>
              <option value="RUNNING">Running</option>
              <option value="DOWN">Down</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>
          </div>
        )}

        {/* Form Actions */}
        <div style={{ 
          display: "flex", 
          gap: "1rem", 
          justifyContent: "flex-end", 
          marginTop: "2rem",
          paddingTop: "1.5rem",
          borderTop: "1px solid #e5e7eb"
        }}>
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: "#ffffff",
              color: "#374151",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              cursor: isLoading ? "not-allowed" : "pointer",
              fontWeight: "500",
              fontSize: "0.9375rem",
              transition: "all 0.15s"
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.currentTarget.style.backgroundColor = "#f9fafb";
                e.currentTarget.style.borderColor = "#9ca3af";
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.currentTarget.style.backgroundColor = "#ffffff";
                e.currentTarget.style.borderColor = "#d1d5db";
              }
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: isLoading ? "#9ca3af" : "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: isLoading ? "not-allowed" : "pointer",
              fontWeight: "600",
              fontSize: "0.9375rem",
              transition: "all 0.15s",
              boxShadow: isLoading ? "none" : "0 1px 2px rgba(0,0,0,0.05)"
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.currentTarget.style.backgroundColor = "#2563eb";
                e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.currentTarget.style.backgroundColor = "#3b82f6";
                e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.05)";
              }
            }}
          >
            {isLoading ? "Saving..." : initialData ? "Update Application" : "Create Application"}
          </button>
        </div>
      </div>
    </form>
  );
}