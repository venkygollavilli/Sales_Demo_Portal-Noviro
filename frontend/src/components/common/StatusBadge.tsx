import type { ApplicationStatus } from "../../types/application";

interface StatusBadgeProps {
  status: ApplicationStatus;
  className?: string;
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const getStatusClasses = (status: ApplicationStatus) => {
    switch (status) {
      case 'RUNNING':
        return 'status-running';
      case 'DOWN':
        return 'status-down';
      case 'MAINTENANCE':
        return 'status-maintenance';
      default:
        return 'status-info';
    }
  };

  return (
    <span
      className={`badge ${getStatusClasses(status)} ${className}`}
      role="status"
      aria-label={`Application status: ${status}`}
    >
      {status}
    </span>
  );
}