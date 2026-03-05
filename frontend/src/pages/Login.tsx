import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../api/auth.api";
import { useAuth } from "../auth/useAuth";
import { useToast } from "../components/common/ToastContainer";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const { showError } = useToast();

  const handleLogin = async () => {
    // Trim whitespace from inputs to prevent login failures
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    // Validate inputs
    if (!trimmedUsername || !trimmedPassword) {
      showError("Please enter both username and password");
      return;
    }

    try {
      setLoading(true);
      console.log("Attempting login for user:", trimmedUsername);
      
      // Send trimmed values to API
      const data = await loginApi({ 
        username: trimmedUsername, 
        password: trimmedPassword 
      });
      
      console.log("Login API response received:", { 
        hasToken: !!data?.access_token, 
        hasUser: !!data?.user,
        userRole: data?.user?.role 
      });
      
      // Verify we got the expected response
      if (!data || !data.access_token || !data.user) {
        console.error("Invalid login response:", data);
        showError("Invalid response from server. Please try again.");
        setLoading(false);
        return;
      }
      
      // Set auth state first
      console.log("Setting auth state...");
      login(data.access_token, data.user);
      
      // Small delay to ensure state is updated before navigation
      // This prevents race conditions with RequireAuth checking auth state
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Redirect based on user role
      console.log("Navigating to:", data.user.role === "ADMIN" ? "/admin/applications" : "/catalog");
      if (data.user.role === "ADMIN") {
        navigate("/admin/applications", { replace: true });
      } else {
        navigate("/catalog", { replace: true });
      }
    } catch (error: unknown) {
      // Enhanced error handling with better messages
      let errorMessage = "Invalid username or password";
      
      if (error && typeof error === 'object') {
        // Check for axios error response
        if ('response' in error) {
          const axiosError = error as { response?: { status?: number; data?: { detail?: string } } };
          if (axiosError.response) {
            if (axiosError.response.status === 401) {
              errorMessage = "Invalid username or password";
            } else if (axiosError.response.status === 429) {
              errorMessage = "Too many login attempts. Please wait a minute and try again.";
            } else if (axiosError.response.data?.detail) {
              errorMessage = String(axiosError.response.data.detail);
            } else {
              errorMessage = `Login failed (Status: ${axiosError.response.status})`;
            }
          }
        }
        // Check for network errors and timeouts
        else if ('message' in error) {
          const message = String(error.message);
          if (message.includes('Network Error') || message.includes('Failed to fetch')) {
            errorMessage = "Cannot connect to server. Please check if the backend is running.";
          } else if (message.includes('timeout') || message.includes('Timeout')) {
            errorMessage = "Request timed out. Please check your connection and try again.";
          } else {
            errorMessage = `Connection error: ${message}`;
          }
        }
        // Check for axios timeout errors (code: 'ECONNABORTED')
        else if ('code' in error) {
          const code = String(error.code);
          if (code === 'ECONNABORTED') {
            errorMessage = "Request timed out. Please check your connection and try again.";
          }
        }
      }
      
      console.error("Login error:", error);
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#f9fafb",
      padding: "20px",
      boxSizing: "border-box"
    }}>
      <div style={{
        backgroundColor: "white",
        padding: "2.5rem",
        borderRadius: "12px",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        width: "100%",
        maxWidth: "400px",
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem"
      }}>
        <div style={{ textAlign: "center", marginBottom: "0.5rem" }}>
          <h2 style={{ 
            margin: 0, 
            fontSize: "1.875rem", 
            fontWeight: "700", 
            color: "#111827",
            marginBottom: "0.5rem"
          }}>
            Sales Demo Portal
          </h2>
          <p style={{ 
            margin: 0, 
            color: "#6b7280", 
            fontSize: "0.875rem" 
          }}>
            Sign in to access the application catalog
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div>
            <label style={{ 
              display: "block", 
              marginBottom: "0.5rem", 
              fontWeight: "600",
              color: "#374151",
              fontSize: "0.9375rem"
            }}>
              Username
            </label>
            <input
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleLogin();
                }
              }}
              autoComplete="username"
              style={{
                width: "100%",
                padding: "0.75rem",
                fontSize: "0.9375rem",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                boxSizing: "border-box",
                color: "#111827",
                backgroundColor: "#ffffff",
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
              fontWeight: "600",
              color: "#374151",
              fontSize: "0.9375rem"
            }}>
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleLogin();
                }
              }}
              autoComplete="current-password"
              style={{
                width: "100%",
                padding: "0.75rem",
                fontSize: "0.9375rem",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                boxSizing: "border-box",
                color: "#111827",
                backgroundColor: "#ffffff",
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

        <button 
          onClick={handleLogin} 
          disabled={loading || !username.trim() || !password.trim()}
          style={{
            width: "100%",
            padding: "0.75rem",
            fontSize: "0.9375rem",
            fontWeight: "600",
            borderRadius: "8px",
            border: "none",
            backgroundColor: loading || !username.trim() || !password.trim() ? "#9ca3af" : "#3b82f6",
            color: "white",
            cursor: loading || !username.trim() || !password.trim() ? "not-allowed" : "pointer",
            transition: "all 0.15s",
            boxShadow: loading || !username.trim() || !password.trim() ? "none" : "0 1px 2px rgba(0,0,0,0.05)"
          }}
          onMouseEnter={(e) => {
            if (!loading && username.trim() && password.trim()) {
              e.currentTarget.style.backgroundColor = "#2563eb";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
            }
          }}
          onMouseLeave={(e) => {
            if (!loading && username.trim() && password.trim()) {
              e.currentTarget.style.backgroundColor = "#3b82f6";
              e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.05)";
            }
          }}
        >
          {loading ? "Logging in..." : "Sign In"}
        </button>
      </div>
    </div>
  );
}
