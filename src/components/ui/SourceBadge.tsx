import React from 'react';
import { DataSource } from '../../state/types';
import { useT } from '../../i18n/useT';

interface SourceBadgeProps {
  source: DataSource;
}

export const SourceBadge: React.FC<SourceBadgeProps> = ({ source }) => {
  const { t } = useT();

  const labels: Record<DataSource, string> = {
    live: t.sources.live,
    reported: t.sources.reported,
    estimate: t.sources.estimate,
  };

  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-control border border-border bg-surface text-muted text-caption font-medium">
      {labels[source]}
    </span>
  );
};
