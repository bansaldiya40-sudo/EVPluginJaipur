import React, { useEffect, useState } from 'react';
import {
  Battery,
  BatteryWarning,
  Check,
  HelpCircle,
  Info,
  Loader2,
  LocateFixed,
  X,
} from 'lucide-react';
import { NetworkStatus, Station } from '../state/types';
import { useT } from '../i18n/useT';
import { loadGoogleMaps, MapsLoadStatus } from '../services/mapsService';
import { MapFallbackSVG } from './MapFallbackSVG';
import { GoogleMapCanvas } from './GoogleMapCanvas';

interface MapViewProps {
  stations: Station[];
  selectedStationId: string | null;
  userLocation: { lat: number; lng: number; isLiveGps?: boolean };
  network: NetworkStatus;
  batteryPercent: number;
  rangeKm: number;
  recenterTrigger: number;
  locating: boolean;
  locationNotice: string | null;
  onSelectStation: (stationId: string) => void;
  onRequestLocation: () => void;
  onClearLocationNotice: () => void;
}

export const MapView: React.FC<MapViewProps> = ({
  stations,
  selectedStationId,
  userLocation,
  network,
  batteryPercent,
  rangeKm,
  recenterTrigger,
  locating,
  locationNotice,
  onSelectStation,
  onRequestLocation,
  onClearLocationNotice,
}) => {
  const { t, fmt, lang } = useT();
  const [legendOpen, setLegendOpen] = useState(false);
  const [mapsStatus, setMapsStatus] = useState<MapsLoadStatus>('missing_key');
  const isLowBattery = batteryPercent < 20;

  useEffect(() => {
    let mounted = true;
    if (network === 'offline') {
      setMapsStatus('error');
      return;
    }
    void loadGoogleMaps(() => {
      if (mounted) setMapsStatus('error');
    }).then((status) => {
      if (mounted) setMapsStatus(status);
    });
    return () => {
      mounted = false;
    };
  }, [network]);

  const useGoogleMap = mapsStatus === 'ready' && network === 'online';

  return (
    <div className="relative w-full h-full bg-surface overflow-hidden">
      {useGoogleMap ? (
        <GoogleMapCanvas
          stations={stations}
          selectedStationId={selectedStationId}
          userLocation={userLocation}
          lang={lang}
          recenterTrigger={recenterTrigger}
          onSelectStation={onSelectStation}
        />
      ) : (
        <MapFallbackSVG
          stations={stations}
          selectedStationId={selectedStationId}
          onSelectStation={onSelectStation}
        />
      )}

      {/* Location feedback toast (permission granted/denied) */}
      {locationNotice && (
        <div
          role="status"
          className="absolute top-[74px] left-6 right-6 z-10 flex items-center justify-between gap-2 px-3 py-2 rounded-control bg-bg border border-border shadow-sheet text-caption text-ink"
        >
          <span>{locationNotice}</span>
          <button
            type="button"
            aria-label="Close"
            onClick={onClearLocationNotice}
            className="text-muted hover:text-ink shrink-0"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Battery chip + info + current-location button floating cleanly on map */}
      <div className="absolute left-6 right-6 bottom-[236px] flex items-center justify-between pointer-events-none z-10">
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
            title={t.home.useMyLocation}
            onClick={onRequestLocation}
            disabled={locating}
            className="w-10 h-10 rounded-control bg-bg border border-border flex items-center justify-center text-ink hover:bg-surface disabled:opacity-60"
          >
            {locating ? (
              <Loader2 className="w-4 h-4 text-forest animate-spin" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <LocateFixed className="w-4 h-4 text-forest" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>

          {legendOpen && (
            <div
              role="dialog"
              aria-label={t.home.legendTitle}
              className="absolute right-0 bottom-12 w-64 bg-bg border border-border rounded-card shadow-sheet p-3 space-y-2 z-20"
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
              <p className="text-[11px] text-muted pt-1.5 border-t border-border">
                {useGoogleMap ? t.home.liveMapNote : t.home.fallbackMapNote}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
