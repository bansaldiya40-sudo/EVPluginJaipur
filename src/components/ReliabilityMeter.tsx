import React from 'react';
import { useT } from '../i18n/useT';
import { Card } from './ui/Card';
import { SourceBadge } from './ui/SourceBadge';
import { ProgressBar } from './ui/ProgressBar';

interface ReliabilityMeterProps {
  reliabilityPct: number;
  embedded?: boolean;
}

export const ReliabilityMeter: React.FC<ReliabilityMeterProps> = ({
  reliabilityPct,
  embedded = false,
}) => {
  const { t, fmt } = useT();

  const content = (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-body font-semibold text-ink">{t.station.reliabilityTitle}</span>
        <SourceBadge source="reported" />
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-h1 text-ink tabular-nums">{reliabilityPct}%</span>
      </div>
      <ProgressBar
        percent={reliabilityPct}
        tone={reliabilityPct < 70 ? 'warn' : 'forest'}
        height="medium"
        ariaLabel={`${reliabilityPct}%`}
      />
      <p className="text-caption text-muted">
        {fmt(t.station.reliabilityExplain, { pct: reliabilityPct })}
      </p>
    </div>
  );

  if (embedded) return content;
  return <Card>{content}</Card>;
};
