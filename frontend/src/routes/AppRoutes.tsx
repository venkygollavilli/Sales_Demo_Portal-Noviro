import { Routes, Route, Navigate } from "react-router-dom";
import { Suspense, lazy } from "react";
import ErrorBoundary from "../components/common/ErrorBoundary";
import SkeletonLoader from "../components/common/SkeletonLoader";

// Eagerly load critical entry components for faster initial load
import Login from "../pages/Login";
import RequireAuth from "../auth/RequireAuth";
import RequireAdmin from "../auth/RequireAdmin";

// Lazy load other components for code splitting (not needed on initial page load)
const AdminLayout = lazy(() => import("../layouts/AdminLayout"));
const ConditionalLayout = lazy(() => import("../layouts/ConditionalLayout"));
const ApplicationList = lazy(() => import("../pages/Admin/ApplicationList"));
const CreateApplication = lazy(() => import("../pages/Admin/CreateApplication"));
const EditApplication = lazy(() => import("../pages/Admin/EditApplication"));
const UserList = lazy(() => import("../pages/Admin/UserList"));
const CreateUser = lazy(() => import("../pages/Admin/CreateUser"));
const CatalogPage = lazy(() => import("../pages/Catalog/CatalogPage"));
const ApplicationDetails = lazy(() => import("../pages/Application/ApplicationDetails"));
const DemoVideo = lazy(() => import("../pages/Application/DemoVideo"));

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen">
    <SkeletonLoader width="200px" height="200px" />
  </div>
);

export default function AppRoutes() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          {/* DEFAULT ROUTE */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* PUBLIC ROUTE */}
          <Route path="/login" element={<Login />} />

          {/* PROTECTED ROUTES - Catalog (All Users - layout depends on role) */}
          <Route element={<RequireAuth />}>
            <Route element={<ConditionalLayout />}>
              <Route path="/catalog" element={<CatalogPage />} />
              <Route path="/catalog/:id" element={<ApplicationDetails />} />
              <Route path="/catalog/:id/demo" element={<DemoVideo />} />
            </Route>
          </Route>

          {/* PROTECTED ROUTES - Admin Only */}
          <Route element={<RequireAuth />}>
            <Route element={<RequireAdmin />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin/applications" element={<ApplicationList />} />
                <Route path="/admin/applications/create" element={<CreateApplication />} />
                <Route path="/admin/applications/:id/edit" element={<EditApplication />} />
                <Route path="/admin/users" element={<UserList />} />
                <Route path="/admin/users/create" element={<CreateUser />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
