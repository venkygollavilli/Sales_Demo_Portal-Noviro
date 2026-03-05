import { useState, useEffect, useCallback, useRef } from "react";
import type { ApplicationFilters, ApplicationStatus, Environment } from "../../types/application";

interface CatalogFiltersProps {
  onFilterChange: (filters: ApplicationFilters) => void;
}

export default function CatalogFilters({ onFilterChange }: CatalogFiltersProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ApplicationStatus | "">("");
  const [environment, setEnvironment] = useState<Environment | "">("");
  const previousFiltersRef = useRef<string | null>(null);

  // Debounced search effect - triggers API call 500ms after user stops typing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const newFilters: ApplicationFilters = {
        search: search.trim() || undefined,
        status: status || undefined,
        environment: environment || undefined,
      };
      
      // Create a string representation to compare
      const filtersString = JSON.stringify(newFilters);
      
      // Only call onFilterChange if filters actually changed
      if (filtersString !== previousFiltersRef.current) {
        previousFiltersRef.current = filtersString;
        onFilterChange(newFilters);
      }
    }, 500); // 500ms debounce delay

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, environment]);

  // Handle search input change
  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
  }, []);

  // Handle status filter change
  const handleStatusChange = useCallback((newStatus: ApplicationStatus | "") => {
    setStatus(newStatus);
  }, []);

  // Handle environment filter change
  const handleEnvironmentChange = useCallback((newEnv: Environment | "") => {
    setEnvironment(newEnv);
  }, []);

  // Clear all filters
  const handleClearFilters = useCallback(() => {
    setSearch("");
    setStatus("");
    setEnvironment("");
  }, []);

  const hasActiveFilters = search.trim() || status || environment;

  return (
    <div
      style={{
        padding: "1.5rem",
        backgroundColor: "white",
        borderRadius: "8px",
        marginBottom: "2rem",
        border: "1px solid #e5e7eb",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}
    >
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center",
        marginBottom: "1rem"
      }}>
        <h3 style={{ 
          margin: 0, 
          fontSize: "1rem", 
          fontWeight: "600",
          color: "#111827"
        }}>
          Filter Applications
        </h3>
        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            style={{
              padding: "0.375rem 0.75rem",
              backgroundColor: "transparent",
              color: "#6b7280",
              border: "1px solid #d1d5db",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "0.875rem",
              fontWeight: "500",
              transition: "all 0.15s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#f9fafb";
              e.currentTarget.style.borderColor = "#9ca3af";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.borderColor = "#d1d5db";
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
        gap: "1rem" 
      }}>
        {/* Search Input */}
        <div style={{ gridColumn: "span 2" }}>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem", 
            fontWeight: "600",
            fontSize: "0.875rem",
            color: "#374151"
          }}>
            Search
          </label>
          <input
            type="text"
            placeholder="Search by name or description..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "0.9375rem",
              color: "#111827",
              backgroundColor: "#ffffff",
              transition: "border-color 0.15s, box-shadow 0.15s",
              boxSizing: "border-box"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#3b82f6";
              e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#d1d5db";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>

        {/* Status Filter */}
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem", 
            fontWeight: "600",
            fontSize: "0.875rem",
            color: "#374151"
          }}>
            Status
          </label>
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value as ApplicationStatus | "")}
            style={{
              width: "100%",
              padding: "0.75rem",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "0.9375rem",
              color: "#111827",
              backgroundColor: "#ffffff",
              cursor: "pointer",
              transition: "border-color 0.15s, box-shadow 0.15s",
              boxSizing: "border-box"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#3b82f6";
              e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#d1d5db";
              e.target.style.boxShadow = "none";
            }}
          >
            <option value="">All Status</option>
            <option value="RUNNING">Running</option>
            <option value="DOWN">Down</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>

        {/* Environment Filter */}
        <div>
          <label style={{ 
            display: "block", 
            marginBottom: "0.5rem", 
            fontWeight: "600",
            fontSize: "0.875rem",
            color: "#374151"
          }}>
            Environment
          </label>
          <select
            value={environment}
            onChange={(e) => handleEnvironmentChange(e.target.value as Environment | "")}
            style={{
              width: "100%",
              padding: "0.75rem",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "0.9375rem",
              color: "#111827",
              backgroundColor: "#ffffff",
              cursor: "pointer",
              transition: "border-color 0.15s, box-shadow 0.15s",
              boxSizing: "border-box"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#3b82f6";
              e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#d1d5db";
              e.target.style.boxShadow = "none";
            }}
          >
            <option value="">All Environments</option>
            <option value="PROD">Production</option>
            <option value="DEV">Development</option>
          </select>
        </div>
      </div>
    </div>
  );
}