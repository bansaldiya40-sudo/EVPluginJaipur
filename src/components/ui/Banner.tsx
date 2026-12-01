import React from 'react';
import { AlertCircle, CheckCircle, HelpCircle, Info } from 'lucide-react';

export type BannerTone = 'neutral' | 'warning' | 'error' | 'success';

interface BannerProps {
  tone?: BannerTone;
  title?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const Banner: React.FC<BannerProps> = ({
  tone = 'neutral',
  title,
  children,
  actions,
  className = '',
}) => {
  const tones: Record<
    BannerTone,
    { border: string; bg: string; iconColor: string; Icon: React.ElementType }
  > = {
    neutral: {
      border: 'border-border',
      bg: 'bg-surface',
      iconColor: 'text-ink',
      Icon: Info,
    },
    warning: {
      border: 'border-status-warn/40',
      bg: 'bg-status-warn-tint',
      iconColor: 'text-status-warn',
      Icon: HelpCircle,
    },
    error: {
      border: 'border-status-err/40',
      bg: 'bg-status-err-tint',
      iconColor: 'text-status-err',
      Icon: AlertCircle,
    },
    success: {
      border: 'border-status-ok/40',
      bg: 'bg-status-ok-tint',
      iconColor: 'text-status-ok',
      Icon: CheckCircle,
    },
  };

  const { border, bg, iconColor, Icon } = tones[tone];

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-card border p-4 ${border} ${bg} ${className}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} strokeWidth={1.5} aria-hidden="true" />
        <div className="flex-1 min-w-0">
          {title && <p className="text-body font-semibold text-ink mb-1">{title}</p>}
          <div className="text-caption text-ink space-y-1">{children}</div>
          {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
        </div>
      </div>
    </div>
  );
};
