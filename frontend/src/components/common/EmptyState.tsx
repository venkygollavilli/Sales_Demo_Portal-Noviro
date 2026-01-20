interface EmptyStateProps {
    message?: string;
    description?: string;
  }
  
  export default function EmptyState({ 
    message = "No applications found",
    description = "Try adjusting your filters or check back later."
  }: EmptyStateProps) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "3rem",
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb"
        }}
      >
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📋</div>
        <p style={{ 
          fontSize: "1.125rem", 
          fontWeight: "600", 
          marginBottom: "0.5rem",
          color: "#111827"
        }}>
          {message}
        </p>
        <p style={{ 
          fontSize: "0.875rem",
          color: "#6b7280",
          margin: 0
        }}>
          {description}
        </p>
      </div>
    );
  }