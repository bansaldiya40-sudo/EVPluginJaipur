import React from 'react';

interface ChipProps {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({ active = false, onClick, children, className = '' }) => {
  const base =
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control text-caption font-medium border transition-colors duration-ui ease-out min-h-[36px]';
  const style = active
    ? 'bg-surface border-forest text-forest'
    : 'bg-bg border-border text-ink hover:bg-surface';

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={`${base} ${style} ${className}`}>
        {children}
      </button>
    );
  }
  return <span className={`${base} ${style} ${className}`}>{children}</span>;
};
