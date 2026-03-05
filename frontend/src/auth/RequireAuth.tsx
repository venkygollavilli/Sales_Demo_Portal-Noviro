import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./useAuth";
import Loader from "../components/common/Loader";

export default function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();

  // Wait for auth check to complete before making decision
  if (isLoading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
