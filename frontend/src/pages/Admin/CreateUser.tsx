import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../../api/auth.api";
import Loader from "../../components/common/Loader";
import { useToast } from "../../components/common/ToastContainer";

export default function CreateUser() {
  const { showSuccess, showError } = useToast();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    role: "USER" as "ADMIN" | "USER",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.username.trim()) {
      newErrors.username = "Username is required";
    } else if (formData.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    } else if (formData.username.length > 50) {
      newErrors.username = "Username must be less than 50 characters";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = "Password must contain at least one uppercase letter";
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = "Password must contain at least one lowercase letter";
    } else if (!/\d/.test(formData.password)) {
      newErrors.password = "Password must contain at least one digit";
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
      newErrors.password = "Password must contain at least one special character";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setIsLoading(true);
      await registerUser({
        username: formData.username.trim(),
        password: formData.password,
        role: formData.role,
      });
      showSuccess("User created successfully!");
      navigate("/admin/users");
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to create user";
      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", width: "100%" }}>
      {/* Header Section */}
      <div style={{
        marginBottom: "2rem",
        paddingBottom: "1rem",
        borderBottom: "2px solid #e5e7eb"
      }}>
        <h1 style={{
          margin: 0,
          fontSize: "1.875rem",
          fontWeight: "700",
          color: "#111827",
          marginBottom: "0.5rem"
        }}>
          Create New User
        </h1>
        <p style={{
          margin: 0,
          color: "#6b7280",
          fontSize: "0.875rem"
        }}>
          Create a new user account with admin or regular user role
        </p>
      </div>

      {/* Form Card */}
      <div style={{
        backgroundColor: "white",
        borderRadius: "8px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid #e5e7eb",
        padding: "2rem"
      }}>
        <form onSubmit={handleSubmit} style={{ width: "100%" }}>
        <div style={{ display: "grid", gap: "1.75rem" }}>
          {/* Username */}
          <div>
            <label style={{ 
              display: "block", 
              marginBottom: "0.5rem", 
              fontWeight: "600",
              color: "#374151",
              fontSize: "0.9375rem"
            }}>
              Username <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "0.75rem",
                border: `1px solid ${errors.username ? "#ef4444" : "#d1d5db"}`,
                borderRadius: "8px",
                fontSize: "0.9375rem",
                color: "#111827",
                backgroundColor: "#ffffff",
                boxSizing: "border-box",
                transition: "border-color 0.15s, box-shadow 0.15s"
              }}
              placeholder="Enter username"
              onFocus={(e) => {
                if (!errors.username) {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
                }
              }}
              onBlur={(e) => {
                e.target.style.borderColor = errors.username ? "#ef4444" : "#d1d5db";
                e.target.style.boxShadow = "none";
              }}
            />
            {errors.username && (
              <p style={{ 
                color: "#ef4444", 
                fontSize: "0.875rem", 
                marginTop: "0.5rem",
                fontWeight: "500"
              }}>
                {errors.username}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label style={{ 
              display: "block", 
              marginBottom: "0.5rem", 
              fontWeight: "600",
              color: "#374151",
              fontSize: "0.9375rem"
            }}>
              Password <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "0.75rem",
                border: `1px solid ${errors.password ? "#ef4444" : "#d1d5db"}`,
                borderRadius: "8px",
                fontSize: "0.9375rem",
                color: "#111827",
                backgroundColor: "#ffffff",
                boxSizing: "border-box",
                transition: "border-color 0.15s, box-shadow 0.15s"
              }}
              placeholder="Enter password"
              onFocus={(e) => {
                if (!errors.password) {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
                }
              }}
              onBlur={(e) => {
                e.target.style.borderColor = errors.password ? "#ef4444" : "#d1d5db";
                e.target.style.boxShadow = "none";
              }}
            />
            {errors.password && (
              <p style={{ 
                color: "#ef4444", 
                fontSize: "0.875rem", 
                marginTop: "0.5rem",
                fontWeight: "500"
              }}>
                {errors.password}
              </p>
            )}
            <p style={{ color: "#6b7280", fontSize: "0.875rem", marginTop: "0.5rem" }}>
              Must be at least 8 characters with uppercase, lowercase, digit, and special character
            </p>
          </div>

          {/* Confirm Password */}
          <div>
            <label style={{ 
              display: "block", 
              marginBottom: "0.5rem", 
              fontWeight: "600",
              color: "#374151",
              fontSize: "0.9375rem"
            }}>
              Confirm Password <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "0.75rem",
                border: `1px solid ${errors.confirmPassword ? "#ef4444" : "#d1d5db"}`,
                borderRadius: "8px",
                fontSize: "0.9375rem",
                color: "#111827",
                backgroundColor: "#ffffff",
                boxSizing: "border-box",
                transition: "border-color 0.15s, box-shadow 0.15s"
              }}
              placeholder="Confirm password"
              onFocus={(e) => {
                if (!errors.confirmPassword) {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
                }
              }}
              onBlur={(e) => {
                e.target.style.borderColor = errors.confirmPassword ? "#ef4444" : "#d1d5db";
                e.target.style.boxShadow = "none";
              }}
            />
            {errors.confirmPassword && (
              <p style={{ 
                color: "#ef4444", 
                fontSize: "0.875rem", 
                marginTop: "0.5rem",
                fontWeight: "500"
              }}>
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* Role */}
          <div>
            <label style={{ 
              display: "block", 
              marginBottom: "0.5rem", 
              fontWeight: "600",
              color: "#374151",
              fontSize: "0.9375rem"
            }}>
              Role <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <select
              name="role"
              value={formData.role}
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
              <option value="USER">Regular User</option>
              <option value="ADMIN">Admin</option>
            </select>
            <p style={{ color: "#6b7280", fontSize: "0.875rem", marginTop: "0.5rem" }}>
              Regular users can view the catalog. Admins can manage applications and users.
            </p>
          </div>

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
              onClick={() => navigate("/admin/users")}
              style={{
                padding: "0.75rem 1.5rem",
                backgroundColor: "#ffffff",
                color: "#374151",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "500",
                fontSize: "0.9375rem",
                transition: "all 0.15s"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#f9fafb";
                e.currentTarget.style.borderColor = "#9ca3af";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#ffffff";
                e.currentTarget.style.borderColor = "#d1d5db";
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              style={{
                padding: "0.75rem 1.5rem",
                backgroundColor: isLoading ? "#9ca3af" : "#10b981",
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
                  e.currentTarget.style.backgroundColor = "#059669";
                  e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = "#10b981";
                  e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.05)";
                }
              }}
            >
              {isLoading ? "Creating..." : "Create User"}
            </button>
          </div>
        </div>
      </form>
      </div>
    </div>
  );
}
