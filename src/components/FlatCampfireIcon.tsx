import React from 'react';

interface FlatCampfireIconProps {
  size?: number;
  className?: string;
  color?: string;
}

/**
 * Flat, borderless organic monochrome campfire icon (no enclosing circle or badge).
 * Uses a single uniform ink across crossed logs and flame silhouette.
 */
export const FlatCampfireIcon: React.FC<FlatCampfireIconProps> = ({
  size = 16,
  className = '',
  color = 'currentColor',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ color }}
    >
      {/* Crossed firewood logs */}
      <path
        d="M4.2 19.6L19.8 16.4"
        stroke="currentColor"
        strokeWidth="2.35"
        strokeLinecap="round"
      />
      <path
        d="M4.2 16.4L19.8 19.6"
        stroke="currentColor"
        strokeWidth="2.35"
        strokeLinecap="round"
      />
      {/* Flat uniform silhouette flame */}
      <path
        d="M12.1 2.4C12.1 2.4 16.9 6.6 16.9 11.4C16.9 14.3 14.8 16.3 12 16.3C9.2 16.3 7.1 14.3 7.1 11.4C7.1 9.1 8.4 7.2 9.4 6.1C9.5 7.4 10.3 8.2 10.9 8.4C10.5 6.3 11.3 4.0 12.1 2.4Z"
        fill="currentColor"
      />
    </svg>
  );
};
