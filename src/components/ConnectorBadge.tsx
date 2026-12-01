import React from 'react';
import { Plug } from 'lucide-react';
import { ConnectorType } from '../state/types';

interface ConnectorBadgeProps {
  connector: ConnectorType;
  kW?: number;
}

export const ConnectorBadge: React.FC<ConnectorBadgeProps> = ({ connector, kW }) => {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-control border border-border bg-surface text-caption font-medium text-ink tabular-nums">
      <Plug className="w-3.5 h-3.5 text-muted" strokeWidth={1.5} aria-hidden="true" />
      <span>{connector}</span>
      {kW !== undefined && <span className="text-muted">· {kW} kW</span>}
    </span>
  );
};
