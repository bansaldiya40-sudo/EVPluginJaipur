import React, { useEffect, useState } from 'react';
import { CheckCircle, Phone, Thermometer } from 'lucide-react';
import { useAppContext } from '../state/AppContext';
import { selectChargerById, selectStationById } from '../state/selectors';
import { JAIPUR_TARIFF } from '../data/tariffs';
import { estimateCo2AvoidedKg, getRateForCharger } from '../logic/estimateCost';
import { getHeatFactor } from '../logic/adjustedChargeTime';
import { chargingService } from '../services/chargingService';
import { useT } from '../i18n/useT';
import { TopBar } from '../components/TopBar';
import { ProgressRing } from '../components/ui/ProgressRing';
import { Stat } from '../components/ui/Stat';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Banner } from '../components/ui/Banner';
import { Accordion } from '../components/ui/Accordion';
import { Modal } from '../components/ui/Modal';
import { BottomSheet } from '../components/ui/BottomSheet';
import { SourceBadge } from '../components/ui/SourceBadge';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { ErrorRecovery } from '../components/ErrorRecovery';
import { EmptyState } from '../components/ui/EmptyState';

export const LiveChargingScreen: React.FC = () => {
  const { state, dispatch, navigateTo } = useAppContext();
  const { t, fmt, lang } = useT();
  const [stopModalOpen, setStopModalOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  const station = selectStationById(state.session.stationId ?? state.selectedStationId ?? 'S1');
  const charger = selectChargerById(state.session.chargerId ?? state.selectedChargerId ?? 'S1-B2');

  const stationName = station ? (lang === 'hi' ? station.nameHi : station.name) : 'EVPlugin Jaipur';
  const chargerLabel = charger?.label ?? 'Charger B2';

  useEffect(() => {
    if (state.session.status !== 'charging' || !charger) return;

    const rate = getRateForCharger(charger.kW, JAIPUR_TARIFF);

    const intervalId = window.setInterval(() => {
      const tick = chargingService.computeNextTick({
        chargerKW: charger.kW,
        vehicleMaxAcceptKW: state.vehicle.maxAcceptKW,
        batteryKWh: state.vehicle.batteryKWh,
        startPercent: state.session.startPercent,
        currentPercent: state.session.percent,
        targetPercent: state.session.targetPercent,
        ambientC: state.ambientC,
        ratePerKWh: rate,
        currentEnergyKWh: state.session.energyKWh,
        speedScale: state.session.speedScale,
        maxSpendINR: state.checkout.maxSpendINR,
      });

      dispatch({
        type: 'TICK_CHARGING',
        energyKWh: tick.energyKWh,
        costINR: tick.costINR,
        percent: tick.percent,
        speedKW: tick.speedKW,
        remainingMin: tick.remainingMin,
        simSecondsAdded: tick.simSecondsAdded,
        completedReason: tick.completedReason,
      });
    }, 500);

    return () => window.clearInterval(intervalId);
  }, [
    state.session.status,
    state.session.percent,
    state.session.energyKWh,
    state.session.startPercent,
    state.session.targetPercent,
    state.session.speedScale,
    state.ambientC,
    state.checkout.maxSpendINR,
    state.vehicle.maxAcceptKW,
    state.vehicle.batteryKWh,
    charger,
    dispatch,
  ]);

  const handleRetryInitiation = async () => {
    if (!station || !charger) return;
    dispatch({ type: 'SET_FAILURE_INJECTION', patch: { initFail: false } });
    dispatch({ type: 'START_INITIATING', stationId: station.id, chargerId: charger.id });
    const res = await chargingService.initiateSession(charger.id, false);
    if (res.ok) {
      dispatch({
        type: 'START_CHARGING',
        speedKW: Math.min(charger.kW, state.vehicle.maxAcceptKW),
        remainingMin: 28,
      });
    }
  };

  const heatFactor = getHeatFactor(state.ambientC);
  const heatReductionPct = heatFactor > 1 ? Math.round((1 - 1 / heatFactor) * 100) : 0;

  if (state.session.status === 'idle') {
    return (
      <div className="flex flex-col flex-1 min-h-0">
        <TopBar showBack={false} />
        <main className="flex-1 p-6 flex flex-col justify-center">
          <EmptyState
            title={t.nav.charging}
            body={t.receipt.noReceiptsBody}
            actionLabel={t.receipt.startSessionCta}
            onAction={() => navigateTo('home')}
          />
        </main>
      </div>
    );
  }

  if (state.session.status === 'failed') {
    return (
      <div className="flex flex-col flex-1 min-h-0">
        <TopBar showBack onBack={() => navigateTo('pay', station?.id)} />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <ErrorRecovery
            tone="error"
            title={t.live.initFailTitle}
            body={t.live.initFailBody}
            primaryAction={{
              label: t.pay.tryAgain,
              onClick: () => void handleRetryInitiation(),
            }}
            secondaryAction={{
              label: t.live.switchCharger,
              onClick: () => navigateTo('station', station?.id ?? 'S1'),
            }}
            tertiaryAction={{
              label: t.live.contactSupport,
              onClick: () => setSupportOpen(true),
            }}
          />
        </main>

        <BottomSheet
          open={supportOpen}
          onClose={() => setSupportOpen(false)}
          title={t.pay.supportSheetTitle}
        >
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 text-body text-ink">
              <Phone className="w-5 h-5 text-forest shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
              <p>
                {fmt(t.pay.supportSheetBody, {
                  station: stationName,
                  charger: chargerLabel,
                })}
              </p>
            </div>
            <Button variant="primary" fullWidth onClick={() => setSupportOpen(false)}>
              OK
            </Button>
          </div>
        </BottomSheet>
      </div>
    );
  }

  if (state.session.status === 'completed') {
    const durationMin = Math.max(1, Math.round(state.session.elapsedSimSec / 60));
    const avgSpeed =
      durationMin > 0
        ? Number(((state.session.energyKWh / durationMin) * 60).toFixed(1))
        : state.session.speedKW;
    const co2 = estimateCo2AvoidedKg(state.session.energyKWh);
    const latestReceiptId = state.activeReceiptId ?? state.receipts[0]?.id ?? '';

    return (
      <div className="flex flex-col flex-1 min-h-0">
        <TopBar showBack={false} />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="text-center space-y-2 pt-2">
            <CheckCircle
              className="w-12 h-12 text-status-ok mx-auto"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <h1 className="text-h1 text-ink">{t.live.completeTitle}</h1>
            <p className="text-caption text-muted">
              {stationName} · {chargerLabel}
            </p>
          </div>

          {state.session.stopReason === 'spend_cap' && state.checkout.maxSpendINR !== null && (
            <Banner tone="warning">
              <p>{fmt(t.live.spendCapReached, { cap: state.checkout.maxSpendINR })}</p>
            </Banner>
          )}

          <Card className="space-y-3">
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              <Stat label={t.live.metricEnergy} value={`${state.session.energyKWh} kWh`} />
              <Stat label={t.live.metricAmount} value={`₹${state.session.costINR}`} />
              <Stat label={t.live.completeDuration} value={`${durationMin} ${t.time.min}`} />
              <Stat label={t.live.completeAvgSpeed} value={`${avgSpeed} kW`} />
            </div>

            <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
              <div>
                <p className="text-caption text-muted">{t.live.completeCo2}</p>
                <p className="text-body font-semibold text-forest tabular-nums">{co2} kg CO₂</p>
                <p className="text-caption text-muted">{t.live.completeCo2Note}</p>
              </div>
              <SourceBadge source="estimate" />
            </div>
          </Card>

          <Banner tone="neutral">
            <p>
              {fmt(t.live.idleWarning, {
                grace: JAIPUR_TARIFF.idleGraceMin,
                fee: JAIPUR_TARIFF.idleFeePerMinINR,
              })}
            </p>
          </Banner>

          <Button
            variant="primary"
            fullWidth
            onClick={() => dispatch({ type: 'VIEW_RECEIPT', receiptId: latestReceiptId, countTap: true })}
          >
            {t.live.viewReceiptBtn}
          </Button>
        </main>
      </div>
    );
  }

  // Active charging / initiating state: Hero 260px ring + 3 stats + closed More details + Stop button
  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar
        showBack
        backDisabled
        backDisabledLabel={t.live.inProgressHeader}
      />

      <main className="flex-1 overflow-y-auto p-6 space-y-6 pb-8">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-h2 text-ink truncate">{stationName}</h1>
            <p className="text-caption text-muted">{chargerLabel}</p>
          </div>
          <SourceBadge source="live" />
        </div>

        {/* Hero: 260px ring, battery % in centre, "Charging" beneath */}
        <div className="flex justify-center py-2">
          <ProgressRing
            percent={state.session.percent}
            size={260}
            strokeWidth={12}
            sublabel={t.live.chargingLabel}
          />
        </div>

        {/* Only 3 stats directly below the ring: Time left, Energy, Cost */}
        <section className="grid grid-cols-3 gap-2 border-y border-border py-3 text-center">
          <div>
            <p className="text-caption text-muted">{t.live.metricTimeLeft}</p>
            <p className="text-h2 text-ink tabular-nums mt-0.5">
              {state.session.remainingMin} {t.time.min}
            </p>
          </div>
          <div>
            <p className="text-caption text-muted">{t.live.metricEnergy}</p>
            <p className="text-h2 text-ink tabular-nums mt-0.5">
              {state.session.energyKWh.toFixed(1)} kWh
            </p>
          </div>
          <div>
            <p className="text-caption text-muted">{t.live.metricAmount}</p>
            <p className="text-h2 text-ink tabular-nums mt-0.5">
              ₹{state.session.costINR}
            </p>
          </div>
        </section>

        {/* Closed-by-default More details row */}
        <Accordion title={t.live.moreDetails}>
          <div className="grid grid-cols-2 gap-3 text-caption">
            <div>
              <p className="text-muted">{t.live.metricSpeed}</p>
              <p className="text-body font-medium text-ink tabular-nums">
                {state.session.speedKW.toFixed(1)} kW
              </p>
            </div>
            <div>
              <p className="text-muted">{t.live.metricTemp}</p>
              <p className="text-body font-medium text-ink tabular-nums">{state.ambientC}°C</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-caption">
            <span className="inline-flex items-center gap-1.5 text-ink">
              <Thermometer className="w-4 h-4 text-status-warn shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>
                {heatReductionPct > 0
                  ? fmt(t.heat.impactReduced, { pct: heatReductionPct })
                  : t.heat.impactNone}
              </span>
            </span>
            <SourceBadge source="estimate" />
          </div>

          <div className="space-y-1.5 pt-2 border-t border-border">
            <p className="text-caption text-muted">{t.live.demoSpeedLabel}</p>
            <SegmentedControl
              ariaLabel={t.live.demoSpeedLabel}
              size="sm"
              value={String(state.session.speedScale)}
              onChange={(val) =>
                dispatch({
                  type: 'SET_SPEED_SCALE',
                  speedScale: Number(val) as 1 | 5 | 20,
                })
              }
              options={[
                { value: '1', label: '1×' },
                { value: '5', label: '5×' },
                { value: '20', label: '20×' },
              ]}
            />
          </div>
        </Accordion>

        {/* Primary action at bottom: Stop charging */}
        <Button
          variant="primary"
          fullWidth
          onClick={() => setStopModalOpen(true)}
        >
          {t.live.stopChargingBtn}
        </Button>
      </main>

      <Modal
        open={stopModalOpen}
        onClose={() => setStopModalOpen(false)}
        title={t.live.stopModalTitle}
      >
        <div className="space-y-4">
          <p className="text-body text-ink">
            {fmt(t.live.stopModalBody, { cost: state.session.costINR })}
          </p>
          <div className="space-y-2">
            <Button variant="primary" fullWidth onClick={() => setStopModalOpen(false)}>
              {t.live.keepCharging}
            </Button>
            <Button
              variant="destructiveSolid"
              fullWidth
              onClick={() => {
                setStopModalOpen(false);
                dispatch({ type: 'COMPLETE_SESSION', reason: 'user' });
              }}
            >
              {t.live.stopAndReceipt}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
