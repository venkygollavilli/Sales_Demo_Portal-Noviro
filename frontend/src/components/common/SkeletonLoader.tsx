import React from 'react';

interface SkeletonLoaderProps {
  className?: string;
  width?: string;
  height?: string;
  rounded?: boolean;
  lines?: number;
  variant?: 'text' | 'rectangular' | 'circular';
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  className = '',
  width = '100%',
  height = '1rem',
  rounded = true,
  lines = 1,
  variant = 'rectangular'
}) => {
  const baseClasses = 'animate-pulse bg-gray-200';

  const getVariantClasses = () => {
    switch (variant) {
      case 'circular':
        return 'rounded-full';
      case 'text':
        return rounded ? 'rounded' : '';
      default:
        return rounded ? 'rounded-lg' : '';
    }
  };

  if (lines > 1) {
    return (
      <div className={`space-y-3 ${className}`}>
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            className={`${baseClasses} ${getVariantClasses()}`}
            style={{
              width: index === lines - 1 ? '60%' : width,
              height: variant === 'text' ? '0.875rem' : height
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`${baseClasses} ${getVariantClasses()} ${className}`}
      style={{ width, height }}
    />
  );
};

// Predefined skeleton components
export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`card p-6 ${className}`}>
    <div className="flex items-start gap-4 mb-4">
      <SkeletonLoader variant="circular" width="3rem" height="3rem" />
      <div className="flex-1">
        <SkeletonLoader className="mb-2" height="1.25rem" width="60%" />
        <SkeletonLoader height="0.875rem" width="40%" />
      </div>
    </div>
    <div className="space-y-2">
      <SkeletonLoader height="0.875rem" />
      <SkeletonLoader height="0.875rem" width="80%" />
      <SkeletonLoader height="0.875rem" width="60%" />
    </div>
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number; columns?: number; className?: string }> = ({
  rows = 5,
  columns = 4,
  className = ''
}) => (
  <div className={`card overflow-hidden ${className}`}>
    {/* Table Header */}
    <div className="border-b border-gray-200 p-4">
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: columns }, (_, i) => (
          <SkeletonLoader key={`header-${i}`} height="1rem" width="80%" />
        ))}
      </div>
    </div>
    {/* Table Rows */}
    <div className="divide-y divide-gray-200">
      {Array.from({ length: rows }, (_, rowIndex) => (
        <div key={`row-${rowIndex}`} className="p-4">
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
            {Array.from({ length: columns }, (_, colIndex) => (
              <SkeletonLoader
                key={`cell-${rowIndex}-${colIndex}`}
                height="1rem"
                width={colIndex === 0 ? "70%" : colIndex === columns - 1 ? "50%" : "90%"}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default SkeletonLoader;