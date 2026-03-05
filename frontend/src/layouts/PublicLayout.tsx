import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

const PublicLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      height: "100%",
      display: "flex", 
      flexDirection: "column",
      width: "100%",
      margin: 0,
      padding: 0,
      boxSizing: "border-box"
    }}>
      {/* Header/Navigation */}
      <header style={{
        backgroundColor: "#1a1a1a",
        color: "white",
        padding: "1rem 2rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        position: "sticky",
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "3rem" }}>
          <h2 style={{ 
            margin: 0, 
            fontSize: "1.25rem",
            fontWeight: "600"
          }}>
            Sales Demo Portal
          </h2>
          <nav style={{ display: "flex", gap: "0.5rem" }}>
            <Link 
              to="/catalog" 
              style={{ 
                color: "white", 
                textDecoration: "none",
                padding: "0.5rem 1rem",
                borderRadius: "6px",
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              Catalog
            </Link>
            {user?.role === "ADMIN" && (
              <Link 
                to="/admin/applications" 
                style={{ 
                  color: "white", 
                  textDecoration: "none",
                  padding: "0.5rem 1rem",
                  borderRadius: "6px",
                  transition: "all 0.2s"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                Admin Panel
              </Link>
            )}
          </nav>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <span style={{ fontSize: "0.9375rem" }}>Welcome, <strong>{user?.username}</strong></span>
          <button
            onClick={handleLogout}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "500",
              fontSize: "0.875rem",
              transition: "background-color 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#c82333";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#dc3545";
            }}
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ 
        flex: 1, 
        padding: "2rem",
        backgroundColor: "#f9fafb",
        width: "100%",
        boxSizing: "border-box",
        overflow: "auto",
        margin: 0
      }}>
        <Outlet />
      </main>
    </div>
  );
};

export default PublicLayout;
