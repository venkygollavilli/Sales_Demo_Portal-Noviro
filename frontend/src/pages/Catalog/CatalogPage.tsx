import { useState, useEffect, useCallback, useRef } from "react";
import { getApplications } from "../../api/applications.api";
import type { Application, ApplicationFilters } from "../../types/application";
import ApplicationCard from "../../components/application/ApplicationCard";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import CatalogFilters from "./CatalogFilters";
import { useToast } from "../../components/common/ToastContainer";

export default function CatalogPage() {
  // State management
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ApplicationFilters>({});
  const { showError } = useToast();
  const filtersRef = useRef<ApplicationFilters>({});

  // Memoized filter comparison
  const filtersEqual = useCallback((f1: ApplicationFilters, f2: ApplicationFilters): boolean => {
    return (
      (f1.search || "") === (f2.search || "") &&
      (f1.status || "") === (f2.status || "") &&
      (f1.environment || "") === (f2.environment || "")
    );
  }, []);

  // Fetch applications when component mounts or filters change
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getApplications(filters);
        setApplications(data.applications);
          } catch {
        const errorMessage = "Failed to load applications. Please try again later.";
        setError(errorMessage);
        showError(errorMessage);
          } finally {
        setLoading(false);
      }
    };

    // Only fetch if filters actually changed (skip initial comparison on mount)
    const isInitialMount = Object.keys(filtersRef.current).length === 0 && Object.keys(filters).length === 0;
    if (!isInitialMount && filtersEqual(filters, filtersRef.current)) {
      return;
    }

    filtersRef.current = filters;
    fetchApplications();
  }, [filters, filtersEqual, showError]);

  // Handle filter changes - memoized to prevent infinite loop
  const handleFilterChange = useCallback((newFilters: ApplicationFilters) => {
    setFilters((prevFilters) => {
      // Only update if filters actually changed
      if (filtersEqual(newFilters, prevFilters)) {
        return prevFilters; // Return same object to prevent re-render
      }
      return newFilters;
    });
  }, [filtersEqual]);

  return (
    <div className="container">
      {/* Header Section */}
      <div className="mb-8 pb-4 border-b-2 border-gray-200">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Application Catalog
        </h1>
        <p className="text-gray-600">
          Browse and access all available applications
        </p>
      </div>

      {/* Filters Section */}
      <CatalogFilters onFilterChange={handleFilterChange} />

      {/* Loading State */}
      {loading && <Loader />}

      {/* Error State */}
      {error && (
        <div className="p-4 bg-error-50 text-error-800 border border-error-200 rounded-lg mb-6 font-medium">
          {error}
        </div>
      )}

      {/* Applications Grid */}
      {!loading && !error && (
        <>
          {applications.length === 0 ? (
            <EmptyState
              message="No applications found"
              description={
                Object.keys(filters).length > 0 
                  ? "Try adjusting your filters or check back later."
                  : "No applications are currently available."
              }
            />
          ) : (
            <>
              <div className="mb-6 text-gray-600 text-sm font-medium">
                Showing {applications.length} application{applications.length !== 1 ? "s" : ""}
                {Object.keys(filters).length > 0 && " (filtered)"}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {applications.map((app) => (
                  <ApplicationCard key={app.id} application={app} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}