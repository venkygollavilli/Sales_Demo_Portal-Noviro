import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path: string) => {
    return location.pathname.startsWith(path);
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
            Sales Demo Portal - Admin
          </h2>
          <nav style={{ display: "flex", gap: "0.5rem" }}>
            <Link 
              to="/admin/applications" 
              style={{ 
                color: isActive("/admin/applications") ? "#60a5fa" : "white", 
                textDecoration: "none",
                padding: "0.5rem 1rem",
                borderRadius: "6px",
                backgroundColor: isActive("/admin/applications") ? "rgba(96, 165, 250, 0.1)" : "transparent",
                fontWeight: isActive("/admin/applications") ? "600" : "400",
                transition: "all 0.2s"
              }}
            >
              Applications
            </Link>
            <Link 
              to="/admin/users" 
              style={{ 
                color: isActive("/admin/users") ? "#60a5fa" : "white", 
                textDecoration: "none",
                padding: "0.5rem 1rem",
                borderRadius: "6px",
                backgroundColor: isActive("/admin/users") ? "rgba(96, 165, 250, 0.1)" : "transparent",
                fontWeight: isActive("/admin/users") ? "600" : "400",
                transition: "all 0.2s"
              }}
            >
              Users
            </Link>
            <Link 
              to="/catalog" 
              style={{ 
                color: isActive("/catalog") ? "#60a5fa" : "white", 
                textDecoration: "none",
                padding: "0.5rem 1rem",
                borderRadius: "6px",
                backgroundColor: isActive("/catalog") ? "rgba(96, 165, 250, 0.1)" : "transparent",
                fontWeight: isActive("/catalog") ? "600" : "400",
                transition: "all 0.2s"
              }}
            >
              View Catalog
            </Link>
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

export default AdminLayout;
