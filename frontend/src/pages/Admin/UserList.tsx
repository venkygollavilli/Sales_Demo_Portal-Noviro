import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUsers, deleteUser } from "../../api/auth.api";
import type { UserResponse } from "../../api/auth.api";
import Loader from "../../components/common/Loader";
import { formatToIST } from "../../utils/dateFormatter";
import { useToast } from "../../components/common/ToastContainer";
import UserDeleteConfirmModal from "../../components/admin/UserDeleteConfirmModal";
import { FaTrash } from "react-icons/fa";

export default function UserList() {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; user: UserResponse | null }>({
    isOpen: false,
    user: null,
  });
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getUsers();
        setUsers(data);
          } catch {
            setError("Failed to load users. Please try again later.");
            // Error is already shown via setError state
          } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);


  const getRoleBadgeColor = (role: string) => {
    return role === "ADMIN" 
      ? { bg: "#3b82f6", text: "#ffffff" } 
      : { bg: "#6b7280", text: "#ffffff" };
  };

  const handleDelete = async () => {
    if (!deleteModal.user) return;

    try {
      setDeletingId(deleteModal.user.id);
      await deleteUser(deleteModal.user.id);
      setUsers((prev) => prev.filter((user) => user.id !== deleteModal.user!.id));
      setDeleteModal({ isOpen: false, user: null });
      showSuccess(`User ${deleteModal.user.username} deleted successfully`);
    } catch (error: unknown) {
      const errorMessage = (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to delete user";
      showError(errorMessage);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div style={{ maxWidth: "1400px", margin: "0 auto", width: "100%" }}>
      {/* Header Section */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "2rem",
        paddingBottom: "1rem",
        borderBottom: "2px solid #e5e7eb"
      }}>
        <div>
          <h1 style={{
            margin: 0,
            fontSize: "1.875rem",
            fontWeight: "700",
            color: "#111827",
            marginBottom: "0.25rem"
          }}>
            User Management
          </h1>
          <p style={{
            margin: 0,
            color: "#6b7280",
            fontSize: "0.875rem"
          }}>
            Manage portal users and their roles
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/users/create")}
          style={{
            padding: "0.75rem 1.5rem",
            backgroundColor: "#10b981",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "0.9375rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#059669";
            e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#10b981";
            e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
          }}
        >
          <span style={{ fontSize: "1.25rem" }}>+</span> Create User
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: "1rem",
            backgroundColor: "#fee2e2",
            color: "#991b1b",
            borderRadius: "8px",
            marginBottom: "1.5rem",
            border: "1px solid #fecaca",
            fontWeight: "500"
          }}
        >
          {error}
        </div>
      )}

      {users.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: "3rem",
          color: "#6b7280",
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb"
        }}>
          <p style={{ margin: 0, fontSize: "1.125rem" }}>
            No users found. Create your first user to get started.
          </p>
        </div>
      ) : (
        <div style={{
          overflowX: "auto",
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb"
        }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                <th style={{ 
                  padding: "1rem 1.25rem", 
                  textAlign: "left", 
                  fontWeight: "600", 
                  color: "#4b5563", 
                  textTransform: "uppercase", 
                  fontSize: "0.75rem", 
                  letterSpacing: "0.05em" 
                }}>
                  Username
                </th>
                <th style={{ 
                  padding: "1rem 1.25rem", 
                  textAlign: "left", 
                  fontWeight: "600", 
                  color: "#4b5563", 
                  textTransform: "uppercase", 
                  fontSize: "0.75rem", 
                  letterSpacing: "0.05em" 
                }}>
                  Role
                </th>
                <th style={{ 
                  padding: "1rem 1.25rem", 
                  textAlign: "left", 
                  fontWeight: "600", 
                  color: "#4b5563", 
                  textTransform: "uppercase", 
                  fontSize: "0.75rem", 
                  letterSpacing: "0.05em" 
                }}>
                  Created At
                </th>
                <th style={{ 
                  padding: "1rem 1.25rem", 
                  textAlign: "center", 
                  fontWeight: "600", 
                  color: "#4b5563", 
                  textTransform: "uppercase", 
                  fontSize: "0.75rem", 
                  letterSpacing: "0.05em" 
                }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const roleColors = getRoleBadgeColor(user.role);
                return (
                  <tr
                    key={user.id}
                    style={{
                      borderBottom: "1px solid #e5e7eb",
                      transition: "background-color 0.15s"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f3f4f6"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "white"}
                  >
                    <td style={{ padding: "1rem 1.25rem", color: "#111827", fontWeight: "500" }}>
                      {user.username}
                    </td>
                    <td style={{ padding: "1rem 1.25rem" }}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "0.25rem 0.75rem",
                          borderRadius: "4px",
                          fontSize: "0.8125rem",
                          fontWeight: "500",
                          backgroundColor: roleColors.bg,
                          color: roleColors.text,
                        }}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: "1rem 1.25rem", color: "#6b7280", fontSize: "0.875rem" }}>
                      {formatToIST(user.created_at)}
                    </td>
                    <td style={{ padding: "1rem 1.25rem", textAlign: "center" }}>
                      <button
                        onClick={() => setDeleteModal({ isOpen: true, user })}
                        disabled={deletingId === user.id}
                        style={{
                          padding: "0.5rem 0.75rem",
                          backgroundColor: deletingId === user.id ? "#9ca3af" : "#ef4444",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: deletingId === user.id ? "not-allowed" : "pointer",
                          fontWeight: "500",
                          fontSize: "0.875rem",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          transition: "all 0.15s",
                        }}
                        onMouseEnter={(e) => {
                          if (deletingId !== user.id) {
                            e.currentTarget.style.backgroundColor = "#dc2626";
                            e.currentTarget.style.transform = "scale(1.05)";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (deletingId !== user.id) {
                            e.currentTarget.style.backgroundColor = "#ef4444";
                            e.currentTarget.style.transform = "scale(1)";
                          }
                        }}
                        title="Delete User"
                        aria-label={`Delete user ${user.username}`}
                      >
                        <FaTrash style={{ fontSize: "0.875rem" }} />
                        {deletingId === user.id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <UserDeleteConfirmModal
        isOpen={deleteModal.isOpen}
        username={deleteModal.user?.username || ""}
        userRole={deleteModal.user?.role || "USER"}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ isOpen: false, user: null })}
        isDeleting={deletingId === deleteModal.user?.id}
      />
    </div>
  );
}
