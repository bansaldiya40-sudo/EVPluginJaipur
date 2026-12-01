import React from 'react';

interface ProgressBarProps {
  percent: number;
  tone?: 'forest' | 'warn';
  height?: 'thin' | 'medium';
  ariaLabel?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percent,
  tone = 'forest',
  height = 'thin',
  ariaLabel,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const fillColor = tone === 'warn' ? 'bg-status-warn' : 'bg-forest';
  const hClass = height === 'thin' ? 'h-1' : 'h-2';

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
      className={`w-full ${hClass} bg-border rounded-control overflow-hidden`}
    >
      <div
        className={`${hClass} ${fillColor} transition-[width] duration-ui ease-out`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};
