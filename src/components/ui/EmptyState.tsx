import React from 'react';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  body,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="bg-surface border border-border rounded-card p-6 text-center space-y-3">
      {icon && <div className="flex justify-center text-muted">{icon}</div>}
      <p className="text-h2 text-ink">{title}</p>
      <p className="text-caption text-muted">{body}</p>
      {actionLabel && onAction && (
        <div className="pt-1">
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
