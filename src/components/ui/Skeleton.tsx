import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = 'h-4 w-full' }) => {
  return <div className={`bg-surface border border-border/50 rounded-control animate-pulse ${className}`} aria-hidden="true" />;
};
