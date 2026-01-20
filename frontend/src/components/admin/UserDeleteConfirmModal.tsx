interface UserDeleteConfirmModalProps {
  isOpen: boolean;
  username: string;
  userRole: "ADMIN" | "USER";
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting?: boolean;
}

export default function UserDeleteConfirmModal({
  isOpen,
  username,
  userRole,
  onConfirm,
  onCancel,
  isDeleting = false,
}: UserDeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
      onClick={onCancel}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "2rem",
          borderRadius: "8px",
          maxWidth: "500px",
          width: "90%",
          boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ marginTop: 0, marginBottom: "1rem", color: "#111827", fontSize: "1.5rem", fontWeight: "600" }}>
          Delete User
        </h2>
        <p style={{ marginBottom: "1rem", color: "#6b7280", fontSize: "0.9375rem", lineHeight: "1.5" }}>
          Are you sure you want to delete user <strong style={{ color: "#111827" }}>{username}</strong>?
          {userRole === "ADMIN" && (
            <span style={{ display: "block", marginTop: "0.5rem", color: "#dc2626", fontWeight: "500" }}>
              ⚠️ This is an admin user. Make sure at least one admin remains in the system.
            </span>
          )}
        </p>
        <p style={{ marginBottom: "1.5rem", color: "#ef4444", fontSize: "0.875rem", fontWeight: "500" }}>
          This action cannot be undone.
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
          <button
            onClick={onCancel}
            disabled={isDeleting}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: "#f3f4f6",
              color: "#374151",
              border: "1px solid #d1d5db",
              borderRadius: "6px",
              cursor: isDeleting ? "not-allowed" : "pointer",
              fontWeight: "500",
              fontSize: "0.9375rem",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              if (!isDeleting) {
                e.currentTarget.style.backgroundColor = "#e5e7eb";
              }
            }}
            onMouseLeave={(e) => {
              if (!isDeleting) {
                e.currentTarget.style.backgroundColor = "#f3f4f6";
              }
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: isDeleting ? "#9ca3af" : "#ef4444",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: isDeleting ? "not-allowed" : "pointer",
              fontWeight: "500",
              fontSize: "0.9375rem",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              if (!isDeleting) {
                e.currentTarget.style.backgroundColor = "#dc2626";
              }
            }}
            onMouseLeave={(e) => {
              if (!isDeleting) {
                e.currentTarget.style.backgroundColor = "#ef4444";
              }
            }}
          >
            {isDeleting ? "Deleting..." : "Delete User"}
          </button>
        </div>
      </div>
    </div>
  );
}
