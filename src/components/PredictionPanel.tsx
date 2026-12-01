import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Station } from '../state/types';
import { predictAvailability } from '../logic/predictAvailability';
import { formatArrivalClock } from '../logic/distanceEta';
import { useT } from '../i18n/useT';
import { Card } from './ui/Card';
import { SourceBadge } from './ui/SourceBadge';

interface PredictionPanelProps {
  station: Station;
  lastUpdatedMin: number;
  embedded?: boolean;
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({
  station,
  lastUpdatedMin,
  embedded = false,
}) => {
  const { t, fmt } = useT();
  const [expanded, setExpanded] = useState(false);

  const pred = predictAvailability(
    { ...station, lastUpdatedMin },
    station.etaMin,
    18,
  );
  const arrivalTime = formatArrivalClock(station.etaMin);

  const confidenceLabel =
    pred.confidence === 'high'
      ? t.prediction.confidenceHigh
      : pred.confidence === 'medium'
        ? t.prediction.confidenceMedium
        : t.prediction.confidenceLow;

  const content = (
    <div className={embedded ? 'space-y-2.5 pt-3 border-t border-border' : 'space-y-2.5'}>
      <div className="flex items-center justify-between gap-2">
        <SourceBadge source="estimate" />
        <span className="text-caption text-muted">
          {fmt(t.time.updatedMinAgo, { min: lastUpdatedMin })}
        </span>
      </div>

      <p className="text-body text-ink">
        {fmt(t.prediction.summaryLine, {
          time: arrivalTime,
          label: t.prediction[pred.labelKey],
          pct: pred.probability,
          confidence: confidenceLabel,
          min: lastUpdatedMin,
        })}
      </p>

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="inline-flex items-center gap-1 min-h-[36px] text-caption font-medium text-forest hover:underline"
      >
        <span>{t.prediction.howEstimated}</span>
        {expanded ? (
          <ChevronUp className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div className="bg-surface border border-border rounded-control p-3 space-y-1.5 text-caption text-ink">
          <p className="font-semibold">{t.prediction.rulesTitle}</p>
          <ul className="list-disc pl-4 space-y-1 text-muted">
            <li>{t.prediction.rule1}</li>
            <li>{fmt(t.prediction.rule2, { pct: station.reliabilityPct })}</li>
            <li>{t.prediction.rule3}</li>
            <li>{t.prediction.rule4}</li>
          </ul>
        </div>
      )}
    </div>
  );

  if (embedded) return content;
  return <Card>{content}</Card>;
};
