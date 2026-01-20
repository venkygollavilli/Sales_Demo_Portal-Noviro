import { useAuth } from "../auth/useAuth";
import AdminLayout from "./AdminLayout";
import PublicLayout from "./PublicLayout";
import Loader from "../components/common/Loader";

/**
 * ConditionalLayout - Renders AdminLayout for admins, PublicLayout for regular users
 * This ensures admins keep the admin navigation when viewing catalog
 */
export default function ConditionalLayout() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  // If user is admin, use AdminLayout (keeps admin navigation)
  if (user?.role === "ADMIN") {
    return <AdminLayout />;
  }

  // Regular users use PublicLayout
  return <PublicLayout />;
}
