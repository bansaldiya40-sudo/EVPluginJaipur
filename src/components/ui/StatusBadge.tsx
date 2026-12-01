import React from 'react';
import { CheckCircle, HelpCircle, Wrench, XCircle } from 'lucide-react';
import { ChargerStatus, StationStatus } from '../../state/types';
import { useT } from '../../i18n/useT';

interface StatusBadgeProps {
  status: StationStatus | ChargerStatus;
  compact?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, compact = false }) => {
  const { t } = useT();

  const config: Record<
    StationStatus | ChargerStatus,
    { label: string; colorClass: string; bgClass: string; Icon: React.ElementType }
  > = {
    available: {
      label: t.status.availableVerified,
      colorClass: 'text-status-ok',
      bgClass: 'bg-status-ok-tint',
      Icon: CheckCircle,
    },
    unverified: {
      label: t.status.unverified,
      colorClass: 'text-status-warn',
      bgClass: 'bg-status-warn-tint',
      Icon: HelpCircle,
    },
    occupied: {
      label: t.status.occupied,
      colorClass: 'text-status-err',
      bgClass: 'bg-status-err-tint',
      Icon: XCircle,
    },
    out_of_service: {
      label: t.status.outOfService,
      colorClass: 'text-status-err',
      bgClass: 'bg-status-err-tint',
      Icon: Wrench,
    },
    blocked: {
      label: t.status.blocked,
      colorClass: 'text-status-err',
      bgClass: 'bg-status-err-tint',
      Icon: XCircle,
    },
  };

  const { label, colorClass, bgClass, Icon } = config[status];

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-control font-medium',
        compact ? 'px-2 py-0.5 text-caption' : 'px-2.5 py-1 text-caption',
        colorClass,
        bgClass,
      ].join(' ')}
    >
      <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
