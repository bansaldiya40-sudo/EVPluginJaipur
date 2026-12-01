import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Station } from '../state/types';
import { useT } from '../i18n/useT';
import { Card } from './ui/Card';
import { StatusBadge } from './ui/StatusBadge';
import { SourceBadge } from './ui/SourceBadge';

interface StationCardProps {
  station: Station;
  selected?: boolean;
  onOpen: (stationId: string) => void;
}

export const StationCard: React.FC<StationCardProps> = ({
  station,
  selected = false,
  onOpen,
}) => {
  const { t, fmt, lang } = useT();

  const name = lang === 'hi' ? station.nameHi : station.name;
  const locality = lang === 'hi' ? station.localityHi : station.locality;

  return (
    <Card selected={selected} padded={false}>
      <button
        type="button"
        onClick={() => onOpen(station.id)}
        className="w-full text-left p-4 flex items-center justify-between gap-3 rounded-card hover:bg-surface/60 transition-colors duration-ui"
      >
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-h2 text-ink truncate">{name}</h3>
              <p className="text-caption text-muted">
                {locality} · {station.distanceKm} {t.time.km} · {station.etaMin} {t.time.min}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={station.status} compact />
            <SourceBadge source={station.source} />
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-ink tabular-nums">
            <span>
              {fmt(t.home.chargersFree, {
                free: station.freeChargers,
                total: station.totalChargers,
              })}
            </span>
            <span className="text-muted">·</span>
            <span>{fmt(t.home.upToKw, { kw: station.maxKW })}</span>
            <span className="text-muted">·</span>
            <span>{fmt(t.home.reliabilityShort, { pct: station.reliabilityPct })}</span>
          </div>
        </div>

        <ChevronRight className="w-5 h-5 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
      </button>
    </Card>
  );
};
