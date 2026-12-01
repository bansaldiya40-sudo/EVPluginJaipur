import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { StationScoreBreakdown } from '../logic/recommendStation';
import { predictAvailability } from '../logic/predictAvailability';
import { useT } from '../i18n/useT';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { SourceBadge } from './ui/SourceBadge';
import { StatusBadge } from './ui/StatusBadge';

interface RecommendationCardProps {
  recommendation: StationScoreBreakdown;
  onViewStation: (stationId: string) => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  onViewStation,
}) => {
  const { t, fmt, lang } = useT();
  const [showWhy, setShowWhy] = useState(false);

  const { station, proximity, reliability, availabilityNow, amenities, totalScore } =
    recommendation;
  const pred = predictAvailability(station, station.etaMin, 18);

  const name = lang === 'hi' ? station.nameHi : station.name;
  const locality = lang === 'hi' ? station.localityHi : station.locality;

  const reasonsParts = [
    `${station.distanceKm} ${t.time.km}`,
    fmt(t.home.reliabilityShort, { pct: station.reliabilityPct }),
    fmt(t.home.chargersFree, { free: station.freeChargers, total: station.totalChargers }),
    ...(station.amenities.shade.state === 'confirmed' ? [t.home.shadedTag] : []),
  ];

  return (
    <Card selected className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption font-semibold text-forest uppercase tracking-wide">
          {t.home.bestForYou}
        </span>
        <SourceBadge source="estimate" />
      </div>

      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-h2 text-ink">{name}</h2>
            <p className="text-caption text-muted">
              {locality} · {station.distanceKm} {t.time.km} · {station.etaMin} {t.time.min}
            </p>
          </div>
          <StatusBadge status={station.status} compact />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-ink tabular-nums">
          <span>
            {fmt(t.home.chargersFree, {
              free: station.freeChargers,
              total: station.totalChargers,
            })}
          </span>
          <span className="text-muted">·</span>
          <span>{fmt(t.home.reliabilityShort, { pct: station.reliabilityPct })}</span>
        </div>

        <p className="mt-1.5 text-caption text-ink">
          {fmt(t.home.predictionLine, {
            label: t.prediction[pred.labelKey],
            pct: pred.probability,
          })}
        </p>

        <p className="mt-1.5 text-caption text-muted">
          {fmt(t.home.recommendedBecause, { reasons: reasonsParts.join(', ') })}
        </p>
      </div>

      {showWhy && (
        <div className="bg-surface border border-border rounded-control p-3 space-y-1.5 text-caption">
          <div className="flex items-center justify-between font-medium text-ink">
            <span>{t.home.scoreBreakdownTitle}</span>
            <span className="tabular-nums text-forest">{totalScore}/100</span>
          </div>
          <p className="text-muted">{t.home.scoreFormula}</p>
          <div className="grid grid-cols-2 gap-1.5 pt-1 text-ink tabular-nums">
            <span>Proximity (40%): {Math.round(proximity * 100)}%</span>
            <span>Reliability (35%): {Math.round(reliability * 100)}%</span>
            <span>Free now (15%): {Math.round(availabilityNow * 100)}%</span>
            <span>Amenities (10%): {Math.round(amenities * 100)}%</span>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <div className="flex-1">
          <Button variant="primary" fullWidth onClick={() => onViewStation(station.id)}>
            {t.home.viewStation}
          </Button>
        </div>
        <button
          type="button"
          onClick={() => setShowWhy((v) => !v)}
          className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-control text-caption font-medium text-forest hover:bg-surface"
        >
          <span>{showWhy ? t.home.hideWhy : t.home.seeWhy}</span>
          {showWhy ? (
            <ChevronUp className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>
    </Card>
  );
};
