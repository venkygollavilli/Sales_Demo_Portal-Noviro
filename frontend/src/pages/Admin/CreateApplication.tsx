import { useNavigate } from "react-router-dom";
import { createApplication } from "../../api/applications.api";
import ApplicationForm, { type ApplicationFormData } from "../../components/admin/ApplicationForm";
import { useState } from "react";
import { useToast } from "../../components/common/ToastContainer";

export default function CreateApplication() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { showSuccess, showError } = useToast();

  const handleSubmit = async (data: ApplicationFormData) => {
    try {
      setIsLoading(true);
      // Convert form data to API payload format
      const payload = {
        name: data.name,
        description: data.description || undefined,
        app_url: data.app_url,
        demo_video_url: data.demo_video_url || undefined,
        health_check_url: data.health_check_url,
        environment: data.environment || undefined,
        login_credentials: data.login_credentials || undefined,
      };
      await createApplication(payload);
      showSuccess("Application created successfully!");
      navigate("/admin/applications");
    } catch (error: unknown) {
      const errorMessage =
        error && typeof error === "object" && "response" in error
          ? (error.response as { data?: { detail?: string } })?.data?.detail || "Failed to create application"
          : "Failed to create application";
      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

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
          Create New Application
        </h1>
        <p style={{
          margin: 0,
          color: "#6b7280",
          fontSize: "0.875rem"
        }}>
          Add a new application to the catalog. Fill in the required fields below.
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
        <ApplicationForm
          onSubmit={handleSubmit}
          onCancel={() => navigate("/admin/applications")}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}