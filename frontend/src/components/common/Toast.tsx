import { useEffect } from "react";

export type ToastType = "success" | "error" | "info" | "warning";

interface ToastProps {
  message: string;
  type: ToastType;
  duration?: number;
  onClose: () => void;
}

export default function Toast({ message, type, duration = 3000, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const getStyles = () => {
    const baseStyles = {
      position: "fixed" as const,
      top: "20px",
      right: "20px",
      padding: "1rem 1.5rem",
      borderRadius: "8px",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)",
      color: "white",
      fontWeight: "500",
      fontSize: "0.9375rem",
      zIndex: 10000,
      display: "flex",
      alignItems: "center",
      gap: "0.75rem",
      minWidth: "300px",
      maxWidth: "500px",
      animation: "slideIn 0.3s ease-out",
    };

    const typeStyles = {
      success: {
        backgroundColor: "#10b981",
        borderLeft: "4px solid #059669",
      },
      error: {
        backgroundColor: "#ef4444",
        borderLeft: "4px solid #dc2626",
      },
      info: {
        backgroundColor: "#3b82f6",
        borderLeft: "4px solid #2563eb",
      },
      warning: {
        backgroundColor: "#f59e0b",
        borderLeft: "4px solid #d97706",
      },
    };

    return { ...baseStyles, ...typeStyles[type] };
  };

  const getIcon = () => {
    switch (type) {
      case "success":
        return "✓";
      case "error":
        return "✕";
      case "info":
        return "ℹ";
      case "warning":
        return "⚠";
      default:
        return "";
    }
  };

  return (
    <>
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes slideOut {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(100%);
            opacity: 0;
          }
        }
      `}</style>
      <div style={getStyles()}>
        <span style={{ fontSize: "1.25rem", fontWeight: "bold" }}>{getIcon()}</span>
        <span style={{ flex: 1 }}>{message}</span>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            color: "white",
            cursor: "pointer",
            fontSize: "1.25rem",
            padding: "0",
            width: "24px",
            height: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.8,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = "1";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = "0.8";
          }}
        >
          ×
        </button>
      </div>
    </>
  );
}
