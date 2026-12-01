import { describe, it, expect } from 'vitest';
import { appReducer, createInitialState } from '../reducer';
import { DEMO_SCENARIOS } from '../../data/scenarios';
import { chargingService } from '../../services/chargingService';

describe('appReducer & scenarios', () => {
  it('triggers all 10 scenarios cleanly and resets back to initial state', () => {
    for (const sc of DEMO_SCENARIOS) {
      const s0 = createInitialState();
      const s1 = appReducer(s0, { type: 'TRIGGER_SCENARIO', scenario: sc.id });
      expect(s1.scenario).toBe(sc.id);
    }

    const dirty = appReducer(createInitialState(), {
      type: 'TRIGGER_SCENARIO',
      scenario: 'fleet_hindi',
    });
    expect(dirty.language).toBe('hi');
    expect(dirty.vehicle.id).toBe('fleet-mg-zs');

    const reset = appReducer(dirty, { type: 'RESET_DEMO' });
    expect(reset.language).toBe('en');
    expect(reset.vehicle.id).toBe('nexon-ev');
    expect(reset.route).toBe('home');
    expect(reset.scenario).toBeNull();
    expect(reset.tapCount).toBe(0);
  });

  it('auto-stops live charging when maxSpendINR cap is reached and generates a receipt', () => {
    let state = createInitialState();
    state = appReducer(state, { type: 'SET_MAX_SPEND', maxSpendINR: 100 });
    state = appReducer(state, { type: 'SET_PAYMENT_METHOD', method: 'upi' });
    state = appReducer(state, {
      type: 'START_INITIATING',
      stationId: 'S1',
      chargerId: 'S1-B2',
    });
    state = appReducer(state, { type: 'START_CHARGING', speedKW: 50, remainingMin: 20 });

    const initialReceiptsCount = state.receipts.length;

    let guard = 0;
    while (state.session.status === 'charging' && guard < 200) {
      const tick = chargingService.computeNextTick({
        chargerKW: 60,
        vehicleMaxAcceptKW: state.vehicle.maxAcceptKW,
        batteryKWh: state.vehicle.batteryKWh,
        startPercent: state.session.startPercent,
        currentPercent: state.session.percent,
        targetPercent: state.session.targetPercent,
        ambientC: state.ambientC,
        ratePerKWh: 18,
        currentEnergyKWh: state.session.energyKWh,
        speedScale: 20,
        maxSpendINR: state.checkout.maxSpendINR,
      });

      state = appReducer(state, {
        type: 'TICK_CHARGING',
        ...tick,
      });
      guard++;
    }

    expect(state.session.status).toBe('completed');
    expect(state.session.stopReason).toBe('spend_cap');
    expect(state.session.costINR).toBe(100);
    expect(state.receipts.length).toBe(initialReceiptsCount + 1);
  });
});
