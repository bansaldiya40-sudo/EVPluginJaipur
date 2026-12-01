import React, { useState } from 'react';
import { Battery, BatteryWarning, Check, HelpCircle, Info, LocateFixed, X } from 'lucide-react';
import { Station } from '../state/types';
import { useT } from '../i18n/useT';
import { MapFallbackSVG } from './MapFallbackSVG';

interface MapViewProps {
  stations: Station[];
  selectedStationId: string | null;
  batteryPercent: number;
  rangeKm: number;
  onSelectStation: (stationId: string) => void;
  onRecenter: () => void;
}

export const MapView: React.FC<MapViewProps> = ({
  stations,
  selectedStationId,
  batteryPercent,
  rangeKm,
  onSelectStation,
  onRecenter,
}) => {
  const { t, fmt } = useT();
  const [legendOpen, setLegendOpen] = useState(false);
  const isLowBattery = batteryPercent < 20;

  return (
    <div className="relative w-full h-full bg-surface overflow-hidden">
      <MapFallbackSVG
        stations={stations}
        selectedStationId={selectedStationId}
        onSelectStation={onSelectStation}
      />

      {/* Battery chip + info + recentre floating cleanly on map */}
      <div className="absolute left-6 right-6 bottom-[236px] flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-control bg-bg border border-border text-caption font-medium text-ink tabular-nums">
          {isLowBattery ? (
            <BatteryWarning className="w-4 h-4 text-status-warn" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Battery className="w-4 h-4 text-forest" strokeWidth={1.5} aria-hidden="true" />
          )}
          <span>{fmt(t.home.batteryChip, { pct: batteryPercent, km: rangeKm })}</span>
          {isLowBattery && (
            <span className="text-status-warn font-semibold">· {t.home.lowBattery}</span>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2 relative">
          <button
            type="button"
            aria-label={t.home.legendTitle}
            aria-expanded={legendOpen}
            onClick={() => setLegendOpen((v) => !v)}
            className="w-10 h-10 rounded-control bg-bg border border-border flex items-center justify-center text-ink hover:bg-surface"
          >
            <Info className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label={t.home.recenterMap}
            onClick={onRecenter}
            className="w-10 h-10 rounded-control bg-bg border border-border flex items-center justify-center text-ink hover:bg-surface"
          >
            <LocateFixed className="w-4 h-4 text-forest" strokeWidth={1.5} aria-hidden="true" />
          </button>

          {legendOpen && (
            <div
              role="dialog"
              aria-label={t.home.legendTitle}
              className="absolute right-0 bottom-12 w-56 bg-bg border border-border rounded-card shadow-sheet p-3 space-y-2 z-20"
            >
              <div className="flex items-center justify-between">
                <span className="text-caption font-semibold text-ink">{t.home.legendTitle}</span>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setLegendOpen(false)}
                  className="text-muted hover:text-ink"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
              <div className="space-y-1.5 text-caption text-ink">
                <p className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-status-ok shrink-0" strokeWidth={2} />
                  <span>{t.home.legendAvailable}</span>
                </p>
                <p className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-status-warn shrink-0" strokeWidth={2} />
                  <span>{t.home.legendUnverified}</span>
                </p>
                <p className="flex items-center gap-2">
                  <X className="w-4 h-4 text-status-err shrink-0" strokeWidth={2} />
                  <span>{t.home.legendOccupied}</span>
                </p>
              </div>
              <p className="text-[11px] text-muted pt-1 border-t border-border">
                {t.home.mapSchematicLabel}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
