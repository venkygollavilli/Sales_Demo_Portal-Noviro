import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getApplications, deleteApplication, refreshApplicationStatus } from "../../api/applications.api";
import type { Application, PaginatedApplications, ApplicationFilters } from "../../types/application";
import StatusBadge from "../../components/common/StatusBadge";
import DeleteConfirmModal from "../../components/admin/DeleteConfirmModal";
import { formatToIST } from "../../utils/dateFormatter";
import { useToast } from "../../components/common/ToastContainer";
import { FaSyncAlt, FaEdit, FaTrash, FaSpinner, FaPlus, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { SkeletonTable } from "../../components/common/SkeletonLoader";

export default function ApplicationList() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<{
    total: number;
    page: number;
    limit: number;
    pages: number;
  }>({
    total: 0,
    page: 1,
    limit: 20,
    pages: 0,
  });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; app: Application | null }>({
    isOpen: false,
    app: null,
  });
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  const fetchApplications = useCallback(async (pageNum: number = pagination.page) => {
    try {
      setLoading(true);
      const filters: ApplicationFilters = {
        page: pageNum,
        limit: pagination.limit,
      };
      const data: PaginatedApplications = await getApplications(filters);
      setApplications(data.applications);
      setPagination({
        total: data.total,
        page: data.page,
        limit: data.limit,
        pages: data.pages,
      });
    } catch {
      showError("Failed to load applications");
    } finally {
      setLoading(false);
    }
  }, [pagination.limit, pagination.page, showError]);

  useEffect(() => {
    fetchApplications(); // Initial load
  }, [fetchApplications]);

  const handleDelete = async () => {
    if (!deleteModal.app) return;

    try {
      setDeletingId(deleteModal.app.id);
      await deleteApplication(deleteModal.app.id);
      setApplications((prev) => prev.filter((app) => app.id !== deleteModal.app!.id));
      setDeleteModal({ isOpen: false, app: null });
      showSuccess("Application deleted successfully");
    } catch {
      showError("Failed to delete application");
    } finally {
      setDeletingId(null);
    }
  };

  const handleRefreshStatus = async (id: string) => {
    try {
      setRefreshingId(id);
      const updated = await refreshApplicationStatus(id);
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? updated : app))
      );
      showSuccess("Status refreshed successfully");
    } catch {
      showError("Failed to refresh status");
    } finally {
      setRefreshingId(null);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchApplications(newPage);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <SkeletonTable rows={5} columns={4} className="mt-6" />
      </div>
    );
  }

      return (
    <div className="container">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8 pb-4 border-b-2 border-gray-200">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            Applications Management
          </h1>
          <p className="text-gray-600">
            Manage and monitor all applications in the catalog
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/applications/create")}
          className="btn btn-success inline-flex items-center gap-2"
          aria-label="Create new application"
        >
          <FaPlus className="text-lg" />
          Create Application
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="card text-center p-12 mt-6">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No applications found
          </h3>
          <p className="text-gray-500">
            Create your first application to get started
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block">
          <div className="card overflow-hidden mt-6">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-5 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Environment
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Last Checked
                    </th>
                    <th className="px-5 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <Link
                          to={`/catalog/${app.id}`}
                          className="text-primary-600 hover:text-primary-800 font-semibold transition-colors"
                        >
                          {app.name}
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {app.environment ? (
                          <span className={`badge ${app.environment === 'PROD' ? 'badge-error' : 'badge-info'}`}>
                            {app.environment}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {app.last_checked_at
                          ? formatToIST(app.last_checked_at)
                          : <span className="text-gray-400 italic">Never</span>}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => handleRefreshStatus(app.id)}
                            disabled={refreshingId === app.id}
                            className={`p-2 rounded-lg border-2 transition-all ${
                              refreshingId === app.id
                                ? 'bg-gray-400 border-gray-400 cursor-not-allowed'
                                : 'bg-primary-600 border-primary-700 text-white hover:bg-primary-700 hover:scale-105'
                            }`}
                            title="Refresh Status"
                            aria-label={`Refresh status for ${app.name}`}
                          >
                            {refreshingId === app.id ? (
                              <FaSpinner className="text-sm animate-spin" />
                            ) : (
                              <FaSyncAlt className="text-sm" />
                            )}
                          </button>
                          <button
                            onClick={() => navigate(`/admin/applications/${app.id}/edit`)}
                            className="p-2 bg-warning-500 border-2 border-warning-600 text-white rounded-lg hover:bg-warning-600 hover:scale-105 transition-all"
                            title="Edit Application"
                            aria-label={`Edit ${app.name}`}
                          >
                            <FaEdit className="text-sm" />
                          </button>
                          <button
                            onClick={() => setDeleteModal({ isOpen: true, app })}
                            className="p-2 bg-error-500 border-2 border-error-600 text-white rounded-lg hover:bg-error-600 hover:scale-105 transition-all"
                            title="Delete Application"
                            aria-label={`Delete ${app.name}`}
                          >
                            <FaTrash className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-4 mt-6">
          {applications.map((app) => (
            <div key={app.id} className="card p-4">
              <div className="flex items-start justify-between mb-3">
                <Link
                  to={`/catalog/${app.id}`}
                  className="text-lg font-semibold text-primary-600 hover:text-primary-800 transition-colors flex-1"
                >
                  {app.name}
                </Link>
                <StatusBadge status={app.status} />
              </div>

              {app.description && (
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {app.description}
                </p>
              )}

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center gap-4">
                  {app.environment && (
                    <span className={`badge ${app.environment === 'PROD' ? 'badge-error' : 'badge-info'}`}>
                      {app.environment}
                    </span>
                  )}
                  <span>
                    {app.last_checked_at
                      ? formatToIST(app.last_checked_at)
                      : 'Never checked'}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleRefreshStatus(app.id)}
                  disabled={refreshingId === app.id}
                  className={`flex-1 btn ${refreshingId === app.id ? 'btn-gray' : 'btn-primary'}`}
                  aria-label={`Refresh status for ${app.name}`}
                >
                  {refreshingId === app.id ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Refreshing...
                    </>
                  ) : (
                    <>
                      <FaSyncAlt className="mr-2" />
                      Refresh
                    </>
                  )}
                </button>
                <button
                  onClick={() => navigate(`/admin/applications/${app.id}/edit`)}
                  className="btn btn-warning"
                  aria-label={`Edit ${app.name}`}
                >
                  <FaEdit />
                </button>
                <button
                  onClick={() => setDeleteModal({ isOpen: true, app })}
                  className="btn btn-danger"
                  aria-label={`Delete ${app.name}`}
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-4 mt-6">
          {applications.map((app) => (
            <div key={app.id} className="card p-4">
              <div className="flex items-start justify-between mb-3">
                <Link
                  to={`/catalog/${app.id}`}
                  className="text-lg font-semibold text-primary-600 hover:text-primary-800 transition-colors flex-1"
                >
                  {app.name}
                </Link>
                <StatusBadge status={app.status} />
              </div>

              {app.description && (
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {app.description}
                </p>
              )}

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center gap-4">
                  {app.environment && (
                    <span className={`badge ${app.environment === 'PROD' ? 'badge-error' : 'badge-info'}`}>
                      {app.environment}
                    </span>
                  )}
                  <span>
                    {app.last_checked_at
                      ? formatToIST(app.last_checked_at)
                      : 'Never checked'}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleRefreshStatus(app.id)}
                  disabled={refreshingId === app.id}
                  className={`flex-1 btn ${refreshingId === app.id ? 'btn-gray' : 'btn-primary'}`}
                  aria-label={`Refresh status for ${app.name}`}
                >
                  {refreshingId === app.id ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Refreshing...
                    </>
                  ) : (
                    <>
                      <FaSyncAlt className="mr-2" />
                      Refresh
                    </>
                  )}
                </button>
                <button
                  onClick={() => navigate(`/admin/applications/${app.id}/edit`)}
                  className="btn btn-warning"
                  aria-label={`Edit ${app.name}`}
                >
                  <FaEdit />
                </button>
                <button
                  onClick={() => setDeleteModal({ isOpen: true, app })}
                  className="btn btn-danger"
                  aria-label={`Delete ${app.name}`}
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
        </>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm text-gray-600">
            Showing {applications.length > 0 ? ((pagination.page - 1) * pagination.limit) + 1 : 0} to{" "}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
            {pagination.total} applications
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="btn btn-ghost disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              <FaChevronLeft className="mr-1" />
              Previous
            </button>

            <div className="flex gap-1">
              {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(pagination.pages - 4, pagination.page - 2)) + i;
                if (pageNum > pagination.pages) return null;

                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      pageNum === pagination.page
                        ? "bg-primary-600 text-white"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                    aria-label={`Page ${pageNum}`}
                    aria-current={pageNum === pagination.page ? "page" : undefined}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages}
              className="btn btn-ghost disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              Next
              <FaChevronRight className="ml-1" />
            </button>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        applicationName={deleteModal.app?.name || ""}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ isOpen: false, app: null })}
        isDeleting={deletingId === deleteModal.app?.id}
      />
    </div>
  );
}