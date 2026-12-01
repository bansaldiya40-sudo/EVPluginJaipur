import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle, HelpCircle, Phone, PlugZap, QrCode, XCircle } from 'lucide-react';
import { useAppContext } from '../state/AppContext';
import {
  selectChargerById,
  selectChargersForStation,
  selectStationById,
} from '../state/selectors';
import { JAIPUR_TARIFF } from '../data/tariffs';
import { estimateSession } from '../logic/estimateCost';
import { paymentService } from '../services/paymentService';
import { chargingService } from '../services/chargingService';
import { useT } from '../i18n/useT';
import { TopBar } from '../components/TopBar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Banner } from '../components/ui/Banner';
import { Accordion } from '../components/ui/Accordion';
import { SourceBadge } from '../components/ui/SourceBadge';
import { BottomSheet } from '../components/ui/BottomSheet';
import { CostBreakdown } from '../components/CostBreakdown';
import { PaymentMethodList } from '../components/PaymentMethodList';
import { ErrorRecovery } from '../components/ErrorRecovery';
import { ConnectorBadge } from '../components/ConnectorBadge';

export const ConnectPayScreen: React.FC = () => {
  const { state, dispatch, navigateTo } = useAppContext();
  const { t, fmt, lang } = useT();

  const station = selectStationById(state.selectedStationId ?? 'S1') ?? selectStationById('S1')!;
  const stationChargers = selectChargersForStation(station.id);
  const charger =
    selectChargerById(state.selectedChargerId) ??
    stationChargers.find((c) => c.status === 'available') ??
    stationChargers[0];

  const [step, setStep] = useState<1 | 2>(
    state.connectionStatus === 'connected' || state.checkout.status === 'failed' ? 2 : 1,
  );
  const [manualOpen, setManualOpen] = useState(state.connectionStatus === 'qr_error');
  const [manualIdInput, setManualIdInput] = useState('');
  const [manualIdError, setManualIdError] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [authStep, setAuthStep] = useState<1 | 2 | 3>(1);

  const cancelledRef = useRef(false);
  const autoNavTimerRef = useRef<number | null>(null);

  const estimate = estimateSession(
    charger,
    state.vehicle,
    JAIPUR_TARIFF,
    state.vehicle.batteryPercent,
    state.session.targetPercent,
    state.ambientC,
  );

  const stationName = lang === 'hi' ? station.nameHi : station.name;
  const vehicleName = lang === 'hi' ? state.vehicle.nameHi : state.vehicle.name;
  const hintCode = charger.label.replace(/^Charger\s+/i, '');

  // Keep step synced if UPI failure scenario jumps straight into ConnectPay
  useEffect(() => {
    if (state.checkout.status === 'failed') {
      setStep(2);
    } else if (state.connectionStatus === 'qr_error') {
      setStep(1);
      setManualOpen(true);
    }
  }, [state.checkout.status, state.connectionStatus]);

  useEffect(() => {
    if (state.checkout.status !== 'success') return;

    setAuthStep(1);
    const t1 = window.setTimeout(() => setAuthStep(2), 550);
    const t2 = window.setTimeout(() => setAuthStep(3), 1150);
    autoNavTimerRef.current = window.setTimeout(() => {
      void launchLiveSession();
    }, 2000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (autoNavTimerRef.current) {
        window.clearTimeout(autoNavTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.checkout.status]);

  const launchLiveSession = async () => {
    if (autoNavTimerRef.current) {
      window.clearTimeout(autoNavTimerRef.current);
      autoNavTimerRef.current = null;
    }
    dispatch({ type: 'START_INITIATING', stationId: station.id, chargerId: charger.id });
    navigateTo('live', station.id);

    const initRes = await chargingService.initiateSession(
      charger.id,
      state.failureInjection.initFail,
    );

    if (!initRes.ok) {
      dispatch({ type: 'FAIL_SESSION', error: 'INITIATION_FAILED' });
      return;
    }

    dispatch({
      type: 'START_CHARGING',
      speedKW: estimate.effectivePeakKW,
      remainingMin: estimate.heatAdjustedMinutes,
    });
  };

  const handleScanQr = () => {
    dispatch({ type: 'INCREMENT_TAP' });
    dispatch({ type: 'SET_CONNECTION_STATUS', status: 'scanning' });

    window.setTimeout(() => {
      if (state.failureInjection.qrFail) {
        dispatch({ type: 'SET_CONNECTION_STATUS', status: 'qr_error' });
        setManualOpen(true);
        return;
      }
      dispatch({ type: 'SET_CONNECTION_STATUS', status: 'cable_detected' });
      window.setTimeout(() => {
        dispatch({ type: 'SET_CONNECTION_STATUS', status: 'connected' });
        window.setTimeout(() => {
          setStep(2);
        }, 350);
      }, 400);
    }, 450);
  };

  const handleManualConnect = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualIdInput.trim().toLowerCase();
    const match = stationChargers.find(
      (c) =>
        c.label.toLowerCase() === cleaned ||
        c.label.replace(/^Charger\s+/i, '').toLowerCase() === cleaned ||
        c.id.toLowerCase() === cleaned,
    );

    if (!match) {
      setManualIdError(true);
      return;
    }

    setManualIdError(false);
    dispatch({ type: 'SELECT_CHARGER', chargerId: match.id });
    dispatch({ type: 'SET_CONNECTION_STATUS', status: 'connected' });
    dispatch({ type: 'SET_FAILURE_INJECTION', patch: { qrFail: false } });
    setManualOpen(false);
    setStep(2);
  };

  const handleAuthorise = async (overrideFail = false) => {
    if (!state.checkout.method) return;
    cancelledRef.current = false;
    dispatch({ type: 'INCREMENT_TAP' });
    dispatch({ type: 'SET_CHECKOUT_STATUS', status: 'processing' });

    const res = await paymentService.authorisePayment({
      method: state.checkout.method,
      upiId: state.checkout.upiId,
      maxSpendINR: state.checkout.maxSpendINR,
      shouldFail: overrideFail ? false : state.failureInjection.upiFail,
      offline: state.network === 'offline',
    });

    if (cancelledRef.current) return;

    if (!res.ok) {
      dispatch({
        type: 'SET_CHECKOUT_STATUS',
        status: 'failed',
        error: res.error ?? 'UPI_FAILED',
      });
      return;
    }

    dispatch({
      type: 'SET_CHECKOUT_STATUS',
      status: 'success',
      offlineQueued: res.offlineQueued,
    });
  };

  const handleCancelProcessing = () => {
    cancelledRef.current = true;
    dispatch({ type: 'SET_CHECKOUT_STATUS', status: 'idle' });
  };

  // Success full-screen confirmation state
  if (state.checkout.status === 'success') {
    const steps = [
      { id: 1, label: t.pay.stepAuth },
      { id: 2, label: t.pay.stepLock },
      { id: 3, label: t.pay.stepStarted },
    ];

    return (
      <div className="flex flex-col flex-1 min-h-0">
        <TopBar showBack={false} />
        <main className="flex-1 p-6 flex flex-col justify-center space-y-6">
          <div className="text-center space-y-2">
            <CheckCircle
              className="w-12 h-12 text-status-ok mx-auto"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <h1 className="text-h1 text-ink">{t.pay.successTitle}</h1>
            <p className="text-body text-muted">
              {fmt(t.pay.successSubtitle, { charger: charger.label })}
            </p>
          </div>

          <Card className="space-y-3">
            {steps.map((s) => {
              const done = authStep >= s.id;
              return (
                <div key={s.id} className="flex items-center gap-3">
                  <CheckCircle
                    className={`w-5 h-5 shrink-0 ${done ? 'text-status-ok' : 'text-border'}`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className={`text-body ${done ? 'text-ink font-medium' : 'text-muted'}`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </Card>

          {state.checkout.offlineQueued && (
            <Banner tone="warning">
              <p>{t.pay.offlineQueueNote}</p>
            </Banner>
          )}

          <Button variant="primary" fullWidth onClick={launchLiveSession}>
            {t.pay.goToChargingNow}
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar
        showBack
        onBack={() => {
          if (step === 2) {
            setStep(1);
          } else {
            navigateTo('station', station.id);
          }
        }}
      />

      <main className="flex-1 overflow-y-auto p-6 space-y-6 pb-8">
        {step === 1 ? (
          <>
            {/* STEP 1: PLUG IN */}
            <section className="space-y-1">
              <p className="text-caption font-medium text-forest">{t.pay.step1Sub}</p>
              <h1 className="text-h1 text-ink">{t.pay.step1Title}</h1>
            </section>

            {/* 1. Charger summary */}
            <Card className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-body font-semibold text-ink">{stationName}</p>
                  <p className="text-caption text-muted">
                    {charger.label} · {vehicleName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('station', station.id)}
                  className="text-caption font-medium text-forest hover:underline min-h-[36px] px-1"
                >
                  {t.pay.editLink}
                </button>
              </div>
              <ConnectorBadge connector={charger.connector} kW={charger.kW} />
            </Card>

            {state.network === 'offline' && (
              <Banner
                tone="warning"
                actions={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setManualOpen(true);
                      setManualIdInput(hintCode);
                    }}
                  >
                    {t.pay.useOnScreenCode}
                  </Button>
                }
              >
                <p>{t.pay.offlineQueueNote}</p>
              </Banner>
            )}

            {/* 2. Connection status */}
            <Card className="space-y-4">
              <div className="flex items-center gap-2.5">
                {state.connectionStatus === 'connected' ? (
                  <CheckCircle className="w-5 h-5 text-status-ok shrink-0" strokeWidth={1.5} aria-hidden="true" />
                ) : state.connectionStatus === 'not_connected' ? (
                  <HelpCircle className="w-5 h-5 text-status-warn shrink-0" strokeWidth={1.5} aria-hidden="true" />
                ) : state.connectionStatus === 'qr_error' ? (
                  <XCircle className="w-5 h-5 text-status-err shrink-0" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <PlugZap className="w-5 h-5 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                )}

                <span className="text-body font-medium text-ink">
                  {state.connectionStatus === 'idle' && t.pay.connIdle}
                  {state.connectionStatus === 'scanning' && t.pay.connScanning}
                  {state.connectionStatus === 'cable_detected' && t.pay.connCable}
                  {state.connectionStatus === 'connected' && t.pay.connConnected}
                  {state.connectionStatus === 'not_connected' && t.pay.connNotConnected}
                  {state.connectionStatus === 'qr_error' && t.pay.connQrError}
                </span>
              </div>

              {state.connectionStatus === 'qr_error' && (
                <ErrorRecovery
                  tone="error"
                  title={t.pay.connQrError}
                  body={t.pay.qrTips}
                  primaryAction={{
                    label: t.pay.enterIdLabel.split('(')[0].trim(),
                    onClick: () => setManualOpen(true),
                  }}
                  secondaryAction={{
                    label: t.pay.tryAgain,
                    onClick: () => {
                      dispatch({ type: 'SET_FAILURE_INJECTION', patch: { qrFail: false } });
                      handleScanQr();
                    },
                  }}
                  tertiaryAction={{
                    label: t.pay.callSupport,
                    onClick: () => setSupportOpen(true),
                  }}
                />
              )}

              {state.connectionStatus !== 'qr_error' && (
                <div className="space-y-2">
                  <Button
                    variant="primary"
                    fullWidth
                    loading={
                      state.connectionStatus === 'scanning' ||
                      state.connectionStatus === 'cable_detected'
                    }
                    onClick={
                      state.connectionStatus === 'connected' ? () => setStep(2) : handleScanQr
                    }
                  >
                    <QrCode className="w-4 h-4 inline mr-1.5" strokeWidth={1.5} aria-hidden="true" />
                    {t.pay.scanQrBtn}
                  </Button>

                  <button
                    type="button"
                    onClick={() => setManualOpen((v) => !v)}
                    className="w-full text-center text-caption font-medium text-forest hover:underline min-h-[36px]"
                  >
                    {t.pay.qrNotWorking}
                  </button>
                </div>
              )}

              {manualOpen && (
                <form onSubmit={handleManualConnect} className="pt-2 border-t border-border space-y-2.5">
                  <label htmlFor="manual-charger-id" className="block text-caption font-medium text-ink">
                    {fmt(t.pay.enterIdLabel, { hint: hintCode })}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="manual-charger-id"
                      type="text"
                      value={manualIdInput}
                      onChange={(e) => {
                        setManualIdInput(e.target.value);
                        setManualIdError(false);
                      }}
                      placeholder={t.pay.enterIdPlaceholder}
                      className="flex-1 h-[44px] px-3 rounded-control border border-border bg-bg text-body text-ink"
                    />
                    <Button type="submit" variant="primary">
                      {t.pay.connectWithIdBtn}
                    </Button>
                  </div>
                  {manualIdError && (
                    <p className="text-caption text-status-err" role="alert">
                      {fmt(t.pay.invalidChargerId, { hint: hintCode })}
                    </p>
                  )}
                </form>
              )}
            </Card>
          </>
        ) : (
          <>
            {/* STEP 2: PAY */}
            <section className="space-y-1">
              <p className="text-caption font-medium text-forest">{t.pay.step2Sub}</p>
              <h1 className="text-h1 text-ink">{t.pay.step2Title}</h1>
            </section>

            {/* 1. Big amount line + headline rate */}
            <Card className="space-y-1.5">
              <p className="text-h2 text-ink tabular-nums">
                {state.checkout.maxSpendINR !== null
                  ? fmt(t.pay.headlineAmount, { cap: state.checkout.maxSpendINR })
                  : t.pay.headlineAmountNoCap}
              </p>
              <p className="text-caption text-muted tabular-nums">
                {fmt(t.pay.headlineRateNote, { rate: estimate.ratePerKWh.toFixed(2) })}
              </p>
            </Card>

            {/* 2. Closed-by-default Cost Breakdown accordion */}
            <Accordion title={t.pay.seeCalculation} rightBadge={<SourceBadge source="estimate" />}>
              <CostBreakdown
                embedded
                tariff={JAIPUR_TARIFF}
                ratePerKWh={estimate.ratePerKWh}
                startPercent={state.vehicle.batteryPercent}
                targetPercent={state.session.targetPercent}
                estimatedEnergyKWh={estimate.energyKWh}
                estimatedCostINR={estimate.estimatedCostINR}
                maxSpendINR={state.checkout.maxSpendINR}
                onChangeMaxSpend={(cap) => dispatch({ type: 'SET_MAX_SPEND', maxSpendINR: cap })}
              />
            </Accordion>

            {/* 3. Two radio options (UPI, Fleet account) */}
            <PaymentMethodList
              method={state.checkout.method}
              upiId={state.checkout.upiId}
              vehicle={state.vehicle}
              onSelectMethod={(method) =>
                dispatch({ type: 'SET_PAYMENT_METHOD', method, countTap: true })
              }
              onChangeUpiId={(upiId) => dispatch({ type: 'SET_UPI_ID', upiId })}
            />

            {/* UPI failure banner */}
            {state.checkout.status === 'failed' && state.checkout.error === 'UPI_FAILED' && (
              <ErrorRecovery
                tone="error"
                title={t.pay.upiFailTitle}
                body={t.pay.upiFailBody}
                primaryAction={{
                  label: t.pay.retryUpi,
                  onClick: () => {
                    dispatch({ type: 'SET_FAILURE_INJECTION', patch: { upiFail: false } });
                    void handleAuthorise(true);
                  },
                }}
                secondaryAction={{
                  label: t.pay.differentUpi,
                  onClick: () => {
                    dispatch({ type: 'SET_CHECKOUT_STATUS', status: 'idle' });
                    document.getElementById('upi-id-input')?.focus();
                  },
                }}
                tertiaryAction={{
                  label: t.pay.switchToFleet,
                  onClick: () => {
                    dispatch({ type: 'SET_PAYMENT_METHOD', method: 'fleet' });
                  },
                }}
              />
            )}

            {/* Primary action */}
            <section className="space-y-2 pt-1">
              {state.checkout.status === 'processing' ? (
                <div className="space-y-2">
                  <Button variant="primary" fullWidth loading disabled>
                    {t.pay.processingBtn}
                  </Button>
                  <Button variant="secondary" fullWidth onClick={handleCancelProcessing}>
                    {t.pay.cancel}
                  </Button>
                </div>
              ) : (
                <Button
                  variant="primary"
                  fullWidth
                  disabled={state.checkout.method === null}
                  helperText={state.checkout.method === null ? t.pay.selectMethodHelper : undefined}
                  onClick={() => void handleAuthorise(false)}
                >
                  {state.checkout.maxSpendINR !== null
                    ? fmt(t.pay.authoriseBtn, { cap: state.checkout.maxSpendINR })
                    : t.pay.authoriseNoCapBtn}
                </Button>
              )}
            </section>
          </>
        )}

        <footer className="pt-1 text-center text-caption text-muted">
          {t.demoDataNote}
        </footer>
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
                charger: charger.label,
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
};
