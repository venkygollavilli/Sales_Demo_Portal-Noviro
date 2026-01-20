import { Link } from "react-router-dom";
import type { Application } from "../../types/application";
import StatusBadge from "../common/StatusBadge";
import { formatToIST } from "../../utils/dateFormatter";

interface ApplicationCardProps {
  application: Application;
}

export default function ApplicationCard({ application }: ApplicationCardProps) {
  return (
    <Link
      to={`/catalog/${application.id}`}
      className="card hover:shadow-lg hover:-translate-y-1 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
      style={{
        display: "block",
        padding: "1.5rem",
        border: "2px solid #e5e7eb",
        borderRadius: "12px",
        backgroundColor: "#ffffff",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)",
        textDecoration: "none",
        color: "inherit",
        height: "100%",
        transition: "all 0.2s ease-in-out"
      }}
      aria-label={`View details for ${application.name}`}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "#3b82f6";
        e.currentTarget.style.boxShadow = "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)";
        e.currentTarget.style.transform = "translateY(-4px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "#e5e7eb";
        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <div className="flex justify-between items-start mb-3" style={{ marginBottom: "1rem" }}>
        <h3 className="text-xl font-semibold text-gray-900 flex-1 hover:text-primary-600 transition-colors" style={{
          fontSize: "1.25rem",
          fontWeight: "600",
          color: "#111827",
          margin: 0,
          lineHeight: "1.5"
        }}>
          {application.name}
        </h3>
        <StatusBadge status={application.status} />
      </div>

      {application.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed" style={{
          color: "#6b7280",
          fontSize: "0.875rem",
          lineHeight: "1.5",
          marginBottom: "1rem",
          marginTop: 0
        }}>
          {application.description}
        </p>
      )}

      <div className="flex items-center justify-between text-sm text-gray-500" style={{
        paddingTop: "1rem",
        borderTop: "1px solid #f3f4f6",
        marginTop: "auto"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          {application.environment && (
            <span className={`badge ${application.environment === 'PROD' ? 'badge-error' : 'badge-info'}`}>
              {application.environment}
            </span>
          )}
        </div>
        {application.last_checked_at && (
          <span style={{ 
            fontSize: "0.75rem", 
            color: "#9ca3af",
            whiteSpace: "nowrap"
          }}>
            {formatToIST(application.last_checked_at)}
          </span>
        )}
      </div>
    </Link>
  );
}