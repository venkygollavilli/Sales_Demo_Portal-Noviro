interface DeleteConfirmModalProps {
    isOpen: boolean;
    applicationName: string;
    onConfirm: () => void;
    onCancel: () => void;
    isDeleting?: boolean;
  }
  
  export default function DeleteConfirmModal({
    isOpen,
    applicationName,
    onConfirm,
    onCancel,
    isDeleting = false,
  }: DeleteConfirmModalProps) {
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
          <h2 style={{ marginTop: 0, marginBottom: "1rem" }}>
            Delete Application
          </h2>
          <p style={{ marginBottom: "1.5rem", color: "#6b7280" }}>
            Are you sure you want to delete <strong>{applicationName}</strong>?
            This action cannot be undone.
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
            <button
              onClick={onCancel}
              disabled={isDeleting}
              style={{
                padding: "0.75rem 1.5rem",
                backgroundColor: "#f3f4f6",
                border: "1px solid #d1d5db",
                borderRadius: "6px",
                cursor: isDeleting ? "not-allowed" : "pointer",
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
              }}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    );
  }