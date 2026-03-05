import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getApplicationById, refreshApplicationStatus } from "../../api/applications.api";
import type { Application } from "../../types/application";
import StatusBadge from "../../components/common/StatusBadge";
import Loader from "../../components/common/Loader";
import { formatToIST } from "../../utils/dateFormatter";
import { useToast } from "../../components/common/ToastContainer";

export default function ApplicationDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showSuccess, showError: showErrorToast } = useToast();
  
  // State management
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch application details on mount
  useEffect(() => {
    const fetchApplication = async () => {
      if (!id) {
        setError("Application ID is required");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const data = await getApplicationById(id);
        setApplication(data);
      } catch {
        setError("Failed to load application details. Please try again.");
        // Error is already shown via setError state
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, [id]); // Re-fetch if ID changes

  // Handle status refresh
  const handleRefreshStatus = async () => {
    if (!id || !application) return;

      try {
        setRefreshing(true);
        const updatedApp = await refreshApplicationStatus(id);
        setApplication(updatedApp);
        showSuccess("Status refreshed successfully!");
      } catch {
        showErrorToast("Failed to refresh status. Please try again.");
      } finally {
      setRefreshing(false);
    }
  };

  // Handle opening application URL
  const handleOpenApp = () => {
    if (application?.app_url) {
      window.open(application.app_url, "_blank", "noopener,noreferrer");
    }
  };

  // Loading state
  if (loading) {
    return <Loader />;
  }

  // Error state
  if (error || !application) {
    return (
      <div style={{ maxWidth: "1000px", margin: "0 auto", width: "100%" }}>
        <div style={{
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb",
          padding: "3rem",
          textAlign: "center"
        }}>
          <h2 style={{
            margin: "0 0 1rem 0",
            fontSize: "1.5rem",
            fontWeight: "600",
            color: "#111827"
          }}>
            Application Not Found
          </h2>
          <p style={{
            color: "#6b7280",
            marginBottom: "2rem",
            fontSize: "0.9375rem"
          }}>
            {error || "The application you're looking for doesn't exist."}
          </p>
          <button
            onClick={() => navigate("/catalog")}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "500",
              fontSize: "0.9375rem",
              transition: "all 0.15s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#2563eb";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#3b82f6";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            Back to Catalog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", width: "100%" }}>
      {/* Back Button */}
      <button
        onClick={() => navigate("/catalog")}
        style={{
          marginBottom: "2rem",
          padding: "0.5rem 1rem",
          backgroundColor: "#ffffff",
          color: "#374151",
          border: "1px solid #d1d5db",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "500",
          fontSize: "0.875rem",
          transition: "all 0.15s",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem"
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
        ← Back to Catalog
      </button>

      {/* Header Section */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "start",
        marginBottom: "1.5rem",
        paddingBottom: "1.5rem",
        borderBottom: "2px solid #e5e7eb"
      }}>
        <div>
          <h1 style={{ 
            margin: "0 0 0.5rem 0", 
            fontSize: "1.875rem",
            fontWeight: "700",
            color: "#111827",
            textShadow: "none"
          }}>
            {application.name}
          </h1>
          {application.environment && (
            <span style={{ 
              display: "inline-block",
              padding: "0.25rem 0.75rem",
              backgroundColor: application.environment === "PROD" ? "#fee2e2" : "#eff6ff",
              color: application.environment === "PROD" ? "#991b1b" : "#1e40af",
              borderRadius: "4px",
              fontSize: "0.8125rem",
              fontWeight: "500",
              textTransform: "uppercase"
            }}>
              {application.environment} Environment
            </span>
          )}
        </div>
      </div>

      {/* Current Status Section - Moved to Top */}
      <div style={{
        marginBottom: "2rem",
        padding: "1.5rem",
        backgroundColor: "white",
        borderRadius: "8px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid #e5e7eb"
      }}>
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          flexWrap: "wrap", 
          gap: "1rem" 
        }}>
          <div style={{ flex: 1, minWidth: "200px" }}>
            <h3 style={{ 
              fontSize: "1rem", 
              marginBottom: "0.75rem", 
              color: "#374151",
              fontWeight: "600"
            }}>
              Current Status
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
              <StatusBadge status={application.status} />
              {application.last_checked_at && (
                <span style={{ 
                  fontSize: "0.875rem", 
                  color: "#6b7280"
                }}>
                  Last checked: {formatToIST(application.last_checked_at)}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={handleRefreshStatus}
            disabled={refreshing}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: refreshing ? "#9ca3af" : "#10b981",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: refreshing ? "not-allowed" : "pointer",
              fontWeight: "600",
              fontSize: "0.9375rem",
              transition: "all 0.15s",
              whiteSpace: "nowrap",
              boxShadow: refreshing ? "none" : "0 1px 3px rgba(0,0,0,0.1)"
            }}
            onMouseEnter={(e) => {
              if (!refreshing) {
                e.currentTarget.style.backgroundColor = "#059669";
                e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
              }
            }}
            onMouseLeave={(e) => {
              if (!refreshing) {
                e.currentTarget.style.backgroundColor = "#10b981";
                e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
              }
            }}
          >
            {refreshing ? "Refreshing..." : "Refresh Status"}
          </button>
        </div>
      </div>

      {/* Description */}
      {application.description && (
        <div style={{ 
          marginBottom: "2rem",
          padding: "1.5rem",
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb"
        }}>
          <h2 style={{ 
            fontSize: "1.125rem", 
            marginBottom: "0.75rem",
            fontWeight: "600",
            color: "#111827"
          }}>
            Description
          </h2>
          <p style={{ 
            color: "#374151", 
            lineHeight: "1.6",
            margin: 0
          }}>
            {application.description}
          </p>
        </div>
      )}

      {/* Details Grid */}
      <div style={{ 
        display: "grid", 
        gap: "1.5rem",
        marginBottom: "2rem"
      }}>
        {/* Application URL */}
        <div style={{
          padding: "1.5rem",
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb"
        }}>
          <h3 style={{ 
            fontSize: "1rem", 
            marginBottom: "0.75rem", 
            color: "#374151",
            fontWeight: "600"
          }}>
            Application URL
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
            <a
              href={application.app_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleOpenApp}
              style={{
                color: "#3b82f6",
                textDecoration: "none",
                wordBreak: "break-all",
                flex: 1,
                minWidth: "200px",
                fontSize: "0.9375rem"
              }}
            >
              {application.app_url}
            </a>
            <button
              onClick={handleOpenApp}
              style={{
                padding: "0.625rem 1.25rem",
                backgroundColor: "#3b82f6",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                whiteSpace: "nowrap",
                fontWeight: "500",
                fontSize: "0.875rem",
                transition: "all 0.15s"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#2563eb";
                e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#3b82f6";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              Open App
            </button>
          </div>
        </div>

        {/* Demo Video URL */}
        <div style={{
          padding: "1.5rem",
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb"
        }}>
          <h3 style={{ 
            fontSize: "1rem", 
            marginBottom: "0.75rem", 
            color: "#374151",
            fontWeight: "600"
          }}>
            Demo Video
          </h3>
          {application.demo_video_url ? (
            <Link
              to={`/catalog/${application.id}/demo`}
              style={{
                color: "#3b82f6",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                fontWeight: "500",
                fontSize: "0.9375rem",
                transition: "color 0.15s"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#2563eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#3b82f6";
              }}
            >
              Watch Demo Video →
            </Link>
          ) : (
            <p style={{ color: "#9ca3af", fontStyle: "italic", margin: 0 }}>
              Demo video not available
            </p>
          )}
        </div>

        {/* Login Credentials */}
        {application.login_credentials && (() => {
          // Parse login credentials - support formats like "username:password", "username : password", etc.
          const credentials = application.login_credentials.trim();
          const separator = credentials.includes(':') ? ':' : 
                           credentials.includes('|') ? '|' : 
                           credentials.includes(' ') ? ' ' : null;
          
          let username = '';
          let password = '';
          
          if (separator) {
            const parts = credentials.split(separator, 2);
            username = parts[0]?.trim() || '';
            password = parts[1]?.trim() || '';
          } else {
            // If no separator found, show as is
            username = credentials;
          }
          
          return (
            <div style={{
              padding: "1.5rem",
              backgroundColor: "#fffbeb",
              borderRadius: "8px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #fde68a"
            }}>
              <h3 style={{ 
                fontSize: "1rem", 
                marginBottom: "1rem", 
                color: "#92400e",
                fontWeight: "600"
              }}>
                Login Credentials
              </h3>
              <div style={{
                backgroundColor: "white",
                padding: "1rem",
                borderRadius: "6px",
                border: "1px solid #fde68a",
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem"
              }}>
                <div>
                  <label style={{
                    display: "block",
                    fontSize: "0.8125rem",
                    fontWeight: "600",
                    color: "#92400e",
                    marginBottom: "0.375rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em"
                  }}>
                    Username
                  </label>
                  <div style={{
                    color: "#78350f",
                    fontFamily: "monospace",
                    fontSize: "0.9375rem",
                    padding: "0.625rem 0.875rem",
                    backgroundColor: "#fef3c7",
                    borderRadius: "4px",
                    wordBreak: "break-word"
                  }}>
                    {username || "Not provided"}
                  </div>
                </div>
                {password && (
                  <div>
                    <label style={{
                      display: "block",
                      fontSize: "0.8125rem",
                      fontWeight: "600",
                      color: "#92400e",
                      marginBottom: "0.375rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em"
                    }}>
                      Password
                    </label>
                    <div style={{
                      color: "#78350f",
                      fontFamily: "monospace",
                      fontSize: "0.9375rem",
                      padding: "0.625rem 0.875rem",
                      backgroundColor: "#fef3c7",
                      borderRadius: "4px",
                      wordBreak: "break-word"
                    }}>
                      {password}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}