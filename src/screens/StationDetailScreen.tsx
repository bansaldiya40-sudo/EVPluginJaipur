import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Navigation, Share2, Thermometer, Wrench } from 'lucide-react';
import { useAppContext } from '../state/AppContext';
import {
  isChargerCompatible,
  selectAlternativeStations,
  selectChargerById,
  selectChargersForStation,
  selectStationById,
} from '../state/selectors';
import { JAIPUR_TARIFF } from '../data/tariffs';
import { estimateSession } from '../logic/estimateCost';
import { predictAvailability } from '../logic/predictAvailability';
import { adjustedChargeTime } from '../logic/adjustedChargeTime';
import { buildGoogleMapsDirectionsUrl } from '../logic/distanceEta';
import { availabilityService } from '../services/availabilityService';
import { stationService } from '../services/stationService';
import { Charger } from '../state/types';
import { useT } from '../i18n/useT';
import { TopBar } from '../components/TopBar';
import { StatusBadge } from '../components/ui/StatusBadge';
import { SourceBadge } from '../components/ui/SourceBadge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { Banner } from '../components/ui/Banner';
import { Accordion } from '../components/ui/Accordion';
import { BottomSheet } from '../components/ui/BottomSheet';
import { Modal } from '../components/ui/Modal';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ReliabilityMeter } from '../components/ReliabilityMeter';
import { PredictionPanel } from '../components/PredictionPanel';
import { ChargerList } from '../components/ChargerList';
import { AmenityList } from '../components/AmenityList';
import { StationCard } from '../components/StationCard';
import { ErrorRecovery } from '../components/ErrorRecovery';

export const StationDetailScreen: React.FC = () => {
  const { state, dispatch, navigateTo } = useAppContext();
  const { t, fmt, lang } = useT();

  const station =
    selectStationById(state.selectedStationId ?? 'S1', state.userLocation) ??
    selectStationById('S1', state.userLocation)!;
  const chargers = selectChargersForStation(station.id);
  const selectedCharger = selectChargerById(state.selectedChargerId);

  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [mapsOpened, setMapsOpened] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const [problemReported, setProblemReported] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [extraUpdatedMin, setExtraUpdatedMin] = useState(0);
  const [refreshedAge, setRefreshedAge] = useState<number | null>(null);
  const [incompatibleModalCharger, setIncompatibleModalCharger] = useState<Charger | null>(null);
  const [proceedAnyway, setProceedAnyway] = useState(false);
  const [heatExpanded, setHeatExpanded] = useState(false);

  const alternativesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setExtraUpdatedMin(0);
    setRefreshedAge(null);
    setProblemReported(false);
    setProceedAnyway(false);
    setHeatExpanded(false);
    const id = window.setInterval(() => {
      setExtraUpdatedMin((m) => m + 1);
    }, 30000);
    return () => window.clearInterval(id);
  }, [station.id]);

  useEffect(() => {
    if (
      state.scenario === 'incompatible_connector' &&
      selectedCharger &&
      !isChargerCompatible(selectedCharger, state.vehicle.connectorTypes)
    ) {
      setIncompatibleModalCharger(selectedCharger);
    }
  }, [state.scenario, selectedCharger, state.vehicle.connectorTypes]);

  const displayedUpdatedMin = (refreshedAge ?? station.lastUpdatedMin) + extraUpdatedMin;
  const stationName = lang === 'hi' ? station.nameHi : station.name;
  const stationLocality = lang === 'hi' ? station.localityHi : station.locality;

  const alternatives = selectAlternativeStations(station.id, 2, state.userLocation);
  const isOutOfService = station.status === 'out_of_service';
  const isNotified = state.notifiedStationIds.includes(station.id);

  const previewCharger =
    selectedCharger ??
    chargers.find((c) => c.status === 'available' && isChargerCompatible(c, state.vehicle.connectorTypes)) ??
    chargers[0];

  const estimate = previewCharger
    ? estimateSession(
        previewCharger,
        state.vehicle,
        JAIPUR_TARIFF,
        20,
        state.session.targetPercent,
        state.ambientC,
      )
    : null;

  const pred = predictAvailability(
    { ...station, lastUpdatedMin: displayedUpdatedMin },
    station.etaMin,
    18,
  );
  const heat = estimate ? adjustedChargeTime(estimate.baseMinutes, state.ambientC) : null;
  const savedMin = heat ? Math.max(4, Math.round(heat.adjustedMinutes * 0.22)) : 6;

  const handleSelectCharger = (charger: Charger) => {
    const compatible = isChargerCompatible(charger, state.vehicle.connectorTypes);
    if (!compatible) {
      setIncompatibleModalCharger(charger);
      return;
    }
    dispatch({ type: 'SELECT_CHARGER', chargerId: charger.id, countTap: true });
  };

  const handleRefreshStatus = async () => {
    setRefreshing(true);
    const snap = await availabilityService.refreshAvailability(
      station.id,
      state.network === 'offline',
    );
    setRefreshing(false);
    if (snap) {
      setRefreshedAge(snap.lastUpdatedMin);
      setExtraUpdatedMin(0);
    }
  };

  const handleReportBlocked = async (chargerId: string) => {
    await stationService.reportBlockedBay(chargerId);
    dispatch({ type: 'REPORT_BLOCKED_BAY', chargerId });
  };

  const handleNotifyBack = async () => {
    await stationService.notifyWhenOnline(station.id);
    dispatch({ type: 'NOTIFY_STATION_ONLINE', stationId: station.id });
  };

  const canProceedWithSelected =
    !!selectedCharger &&
    selectedCharger.stationId === station.id &&
    isChargerCompatible(selectedCharger, state.vehicle.connectorTypes) &&
    (selectedCharger.status === 'available' || selectedCharger.status === 'unverified');

  const blockedSelected =
    selectedCharger &&
    selectedCharger.stationId === station.id &&
    selectedCharger.status === 'blocked';

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar showBack onBack={() => navigateTo('home')} />

      <main className="flex-1 overflow-y-auto p-6 space-y-6 pb-8">
        {/* Top header: station name, status badge, distance & ETA on one line */}
        <section className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h1 className="text-h1 text-ink">{stationName}</h1>
            <div className="flex items-center gap-1 shrink-0 -mr-2 -mt-1">
              <button
                type="button"
                aria-label={t.station.navigate}
                onClick={() => {
                  setMapsOpened(false);
                  setDirectionsOpen(true);
                }}
                className="min-w-[40px] min-h-[40px] rounded-control flex items-center justify-center text-ink hover:bg-surface"
              >
                <Navigation className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label={t.station.share}
                onClick={() => setShareToast(true)}
                className="min-w-[40px] min-h-[40px] rounded-control flex items-center justify-center text-ink hover:bg-surface"
              >
                <Share2 className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-caption text-muted tabular-nums">
            <StatusBadge status={station.status} compact />
            <span>
              {station.distanceKm} {t.time.km} · {station.etaMin} {t.time.min}
            </span>
          </div>

          {shareToast && (
            <p className="text-caption text-forest" role="status">
              {t.station.shareCopied}
            </p>
          )}
        </section>

        {state.network === 'offline' && (
          <Banner tone="warning">
            <p>{t.station.offlineFlag}</p>
          </Banner>
        )}

        {station.weakSignal && (
          <Banner tone="neutral">
            <p>{t.station.basementSignalNote}</p>
          </Banner>
        )}

        {/* Out of service recovery */}
        {isOutOfService && (
          <div ref={alternativesRef} className="space-y-4">
            <Banner
              tone="error"
              title={t.station.outOfServiceTitle}
              actions={
                <>
                  <Button
                    variant="primary"
                    onClick={() =>
                      alternativesRef.current?.scrollIntoView({ behavior: 'smooth' })
                    }
                  >
                    {t.station.seeAlternatives}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={handleNotifyBack}
                    disabled={isNotified}
                  >
                    {t.station.notifyWhenBack}
                  </Button>
                </>
              }
            >
              <div className="flex items-center gap-1.5 mb-1">
                <Wrench className="w-4 h-4 text-status-err" strokeWidth={1.5} aria-hidden="true" />
                <SourceBadge source="reported" />
              </div>
              <p>{t.station.outOfServiceBody}</p>
              {isNotified && (
                <p className="font-medium text-forest pt-1">{t.station.notifiedConfirm}</p>
              )}
            </Banner>

            <section className="space-y-3">
              <SectionHeader title={t.station.seeAlternatives} />
              {alternatives.map((alt) => (
                <StationCard
                  key={alt.id}
                  station={alt}
                  onOpen={(id) => {
                    dispatch({ type: 'SELECT_STATION', stationId: id });
                    navigateTo('station', id);
                  }}
                />
              ))}
            </section>
          </div>
        )}

        {/* Uncertain availability recovery */}
        {station.status === 'unverified' && (
          <ErrorRecovery
            tone="warning"
            title={t.status.unverified}
            body={fmt(t.time.lastCheckMinAgo, { min: displayedUpdatedMin })}
            primaryAction={{
              label: refreshing ? '...' : t.station.refreshStatus,
              onClick: handleRefreshStatus,
            }}
            secondaryAction={{
              label: t.station.navigateAnyway,
              onClick: () => setProceedAnyway(true),
            }}
            tertiaryAction={{
              label: t.station.chooseVerifiedAlt,
              onClick: () => {
                const alt = alternatives.find((a) => a.status === 'available');
                if (alt) {
                  dispatch({ type: 'SELECT_STATION', stationId: alt.id });
                  navigateTo('station', alt.id);
                }
              },
            }}
          />
        )}

        {proceedAnyway && (
          <Banner tone="neutral">
            <p>{t.station.navigateAnyway}</p>
          </Banner>
        )}

        {/* Visible block 1: Availability */}
        <Card className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-h2 text-ink tabular-nums">
              {fmt(t.home.chargersFree, {
                free: station.freeChargers,
                total: station.totalChargers,
              })}
            </span>
            <SourceBadge source={station.source} />
          </div>
          <div
            className="grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${Math.min(8, station.totalChargers)}, minmax(0, 1fr))`,
            }}
            aria-hidden="true"
          >
            {Array.from({ length: station.totalChargers }).map((_, idx) => {
              const isFree = idx < station.freeChargers;
              const segColor = isFree
                ? station.status === 'unverified'
                  ? 'bg-status-warn'
                  : 'bg-status-ok'
                : 'bg-border';
              return <div key={idx} className={`h-2 rounded-control ${segColor}`} />;
            })}
          </div>
          <div className="flex items-center justify-between gap-2 text-caption text-muted">
            <span>{fmt(t.time.updatedMinAgo, { min: displayedUpdatedMin })}</span>
            <span>{t.home.simulatedAvailabilityNote}</span>
          </div>
        </Card>

        {/* Visible block 2: Charger list with one selected */}
        <section className="space-y-3">
          <SectionHeader
            title={t.station.chargersTitle}
            right={
              <Chip
                active={state.filters.compatibleOnly}
                onClick={() => dispatch({ type: 'TOGGLE_COMPATIBLE_ONLY' })}
              >
                {t.station.compatibleOnlyChip}
              </Chip>
            }
          />

          <ChargerList
            chargers={chargers}
            vehicleConnectors={state.vehicle.connectorTypes}
            selectedChargerId={state.selectedChargerId}
            compatibleOnly={state.filters.compatibleOnly}
            onSelectCharger={handleSelectCharger}
          />

          {blockedSelected && selectedCharger && (
            <ErrorRecovery
              tone="error"
              title={t.status.blocked}
              body={fmt(t.station.blockedBayExplain, {
                min: selectedCharger.estimatedWaitMin ?? 12,
              })}
              primaryAction={{
                label: t.station.chooseAnotherCharger,
                onClick: () => {
                  const firstValid = alternatives[0];
                  if (firstValid) {
                    dispatch({ type: 'SELECT_STATION', stationId: firstValid.id });
                    navigateTo('station', firstValid.id);
                  }
                },
              }}
              secondaryAction={{
                label: state.reportedBlockedBayIds.includes(selectedCharger.id)
                  ? t.station.blockedReported
                  : t.station.reportBlockedBay,
                onClick: () => handleReportBlocked(selectedCharger.id),
              }}
            />
          )}
        </section>

        {/* Visible block 3: Estimated time and cost */}
        {estimate && (
          <Card className="flex items-center justify-between gap-3">
            <div>
              <p className="text-caption text-muted">{t.station.estimatedSessionTitle}</p>
              <p className="text-body font-medium text-ink tabular-nums">
                {fmt(t.station.estimatedRange, {
                  to: state.session.targetPercent,
                  min: heat?.isHeatAffected ? estimate.heatAdjustedMinutes : estimate.baseMinutes,
                  cost: estimate.estimatedCostINR,
                })}
              </p>
            </div>
            <SourceBadge source="estimate" />
          </Card>
        )}

        {/* Collapsed accordions (closed by default) */}
        <section className="space-y-2.5">
          {/* Heat notice: single-line banner that expands */}
          {heat && heat.isHeatAffected && (
            <div className="rounded-card border border-status-warn/40 bg-status-warn-tint overflow-hidden">
              <button
                type="button"
                onClick={() => setHeatExpanded((v) => !v)}
                aria-expanded={heatExpanded}
                className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Thermometer
                    className="w-4 h-4 text-status-warn shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className="text-caption font-medium text-ink truncate">
                    {fmt(t.heat.singleLine, {
                      temp: state.ambientC,
                      adj: heat.adjustedMinutes,
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <SourceBadge source="estimate" />
                  {heatExpanded ? (
                    <ChevronUp className="w-4 h-4 text-muted" strokeWidth={1.5} />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted" strokeWidth={1.5} />
                  )}
                </div>
              </button>

              {heatExpanded && (
                <div className="px-4 pb-4 pt-2 border-t border-status-warn/20 space-y-2.5 text-caption text-ink">
                  <p>
                    {fmt(t.heat.bannerBody, {
                      base: heat.baseMinutes,
                      adj: heat.adjustedMinutes,
                    })}
                  </p>
                  <p className="text-muted">{t.heat.honestyLine}</p>
                  {state.session.targetPercent <= 70 && (
                    <p className="font-medium text-forest">
                      {fmt(t.heat.chargeTo70Applied, { min: savedMin })}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        dispatch({ type: 'TOGGLE_SHADED_ONLY', value: true });
                        navigateTo('home');
                      }}
                    >
                      {t.heat.seeShadedAction}
                    </Button>
                    {state.session.targetPercent > 70 && (
                      <Button
                        variant="secondary"
                        onClick={() =>
                          dispatch({ type: 'SET_TARGET_PERCENT', targetPercent: 70 })
                        }
                      >
                        {fmt(t.heat.chargeTo70Action, { min: savedMin })}
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Reliability and prediction details (closed by default) */}
          <Accordion
            title={t.station.reliabilityAccordion}
            summary={`${station.reliabilityPct}% · ${pred.probability}% (${t.prediction[pred.labelKey]})`}
          >
            <ReliabilityMeter embedded reliabilityPct={station.reliabilityPct} />
            <PredictionPanel embedded station={station} lastUpdatedMin={displayedUpdatedMin} />
          </Accordion>

          {/* Amenities (closed by default) */}
          <Accordion title={t.station.amenitiesTitle}>
            <AmenityList amenities={station.amenities} />
          </Accordion>
        </section>

        <footer className="pt-1 text-center text-caption text-muted">
          {t.demoDataNote}
        </footer>
      </main>

      {/* Sticky action bar */}
      <div className="bg-bg border-t border-border shadow-sheet px-6 py-3 space-y-1 shrink-0">
        {isOutOfService ? (
          <Button
            variant="primary"
            fullWidth
            onClick={() => {
              const alt = alternatives[0];
              if (alt) {
                dispatch({ type: 'SELECT_STATION', stationId: alt.id });
                navigateTo('station', alt.id);
              }
            }}
          >
            {t.station.seeAlternatives}
          </Button>
        ) : (
          <Button
            variant="primary"
            fullWidth
            disabled={!canProceedWithSelected}
            helperText={!canProceedWithSelected ? t.station.selectChargerHelper : undefined}
            onClick={() => navigateTo('pay', station.id, true)}
          >
            {selectedCharger && canProceedWithSelected
              ? fmt(t.station.selectChargerBtn, { label: selectedCharger.label })
              : t.station.selectChargerDefault}
          </Button>
        )}

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => setProblemReported(true)}
            className="text-caption font-medium text-muted hover:text-ink min-h-[36px] px-2"
          >
            {problemReported ? t.station.reportedThanks : t.station.reportProblem}
          </button>
        </div>
      </div>

      <BottomSheet
        open={directionsOpen}
        onClose={() => setDirectionsOpen(false)}
        title={fmt(t.station.directionsTitle, { name: stationName })}
      >
        <div className="space-y-4">
          <p className="text-body text-ink">
            {stationLocality} ·{' '}
            {fmt(t.station.directionsBody, {
              origin: lang === 'hi' ? state.userLocation.labelHi : state.userLocation.label,
              km: station.distanceKm,
              eta: station.etaMin,
            })}
          </p>
          {mapsOpened && (
            <p className="text-caption font-medium text-forest">{t.station.mapsOpened}</p>
          )}
          <a
            href={buildGoogleMapsDirectionsUrl({
              destLat: station.lat,
              destLng: station.lng,
              originLat: state.userLocation.isLiveGps ? state.userLocation.lat : undefined,
              originLng: state.userLocation.isLiveGps ? state.userLocation.lng : undefined,
            })}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMapsOpened(true)}
            className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-4 py-2.5 rounded-control bg-forest text-white border border-forest text-body font-medium hover:opacity-95"
          >
            <Navigation className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>{t.station.openInMaps}</span>
          </a>
        </div>
      </BottomSheet>

      <Modal
        open={incompatibleModalCharger !== null}
        onClose={() => setIncompatibleModalCharger(null)}
        title={t.station.incompatibleTitle}
      >
        {incompatibleModalCharger && (
          <div className="space-y-4">
            <p className="text-body text-ink">
              {fmt(t.station.incompatibleBody, {
                chargerConn: incompatibleModalCharger.connector,
                vehicle: lang === 'hi' ? state.vehicle.nameHi : state.vehicle.name,
                vehicleConn: state.vehicle.connectorTypes.join(', '),
              })}
            </p>
            <div className="space-y-2">
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  dispatch({ type: 'TOGGLE_COMPATIBLE_ONLY', value: true });
                  dispatch({ type: 'SELECT_CHARGER', chargerId: null });
                  setIncompatibleModalCharger(null);
                }}
              >
                {t.station.showCompatibleHere}
              </Button>
              <Button
                variant="secondary"
                fullWidth
                onClick={() => {
                  setIncompatibleModalCharger(null);
                  navigateTo('home');
                }}
              >
                {t.station.findCompatibleStation}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
