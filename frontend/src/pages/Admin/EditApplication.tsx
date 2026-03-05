import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { getApplicationById, updateApplication } from "../../api/applications.api";
import type { Application } from "../../types/application";
import ApplicationForm, { type ApplicationFormData } from "../../components/admin/ApplicationForm";
import Loader from "../../components/common/Loader";
import { useToast } from "../../components/common/ToastContainer";

export default function EditApplication() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchApplication = async () => {
      if (!id) {
        navigate("/admin/applications");
        return;
      }

      try {
        const data = await getApplicationById(id);
        setApplication(data);
      } catch {
        showError("Failed to load application");
        navigate("/admin/applications");
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, [id, navigate, showError]);

  const handleSubmit = async (data: ApplicationFormData) => {
    if (!id) return;

    try {
      setIsSaving(true);
      // Convert form data to API payload format
      const payload = {
        name: data.name,
        description: data.description || undefined,
        app_url: data.app_url,
        demo_video_url: data.demo_video_url || undefined,
        health_check_url: data.health_check_url,
        environment: data.environment || undefined,
        login_credentials: data.login_credentials || undefined,
        status: data.status,
      };
      await updateApplication(id, payload);
      showSuccess("Application updated successfully!");
      navigate("/admin/applications");
    } catch (error: unknown) {
      const errorMessage =
        error && typeof error === "object" && "response" in error
          ? (error.response as { data?: { detail?: string } })?.data?.detail || "Failed to update application"
          : "Failed to update application";
      showError(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  if (!application) {
    return (
      <div style={{ maxWidth: "900px", margin: "0 auto", width: "100%" }}>
        <div style={{
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb",
          padding: "2rem",
          textAlign: "center"
        }}>
          <h2 style={{ color: "#111827", marginBottom: "1rem" }}>Application not found</h2>
          <button 
            onClick={() => navigate("/admin/applications")}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "500"
            }}
          >
            Back to List
          </button>
        </div>
      </div>
    );
  }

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
          Edit Application
        </h1>
        <p style={{
          margin: 0,
          color: "#6b7280",
          fontSize: "0.875rem"
        }}>
          Update application details. Modify the fields below as needed.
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
          initialData={application}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/admin/applications")}
          isLoading={isSaving}
        />
      </div>
    </div>
  );
}