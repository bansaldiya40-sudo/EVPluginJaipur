import { describe, it, expect } from 'vitest';
import { STATIONS } from '../../data/stations';
import { CHARGERS } from '../../data/chargers';
import { JAIPUR_TARIFF } from '../../data/tariffs';
import { VEHICLE_NEXON } from '../../data/vehicles';
import { predictAvailability } from '../predictAvailability';
import { adjustedChargeTime } from '../adjustedChargeTime';
import { recommendStation, rankStations } from '../recommendStation';
import { estimateSession, computeEffectiveKW } from '../estimateCost';

describe('predictAvailability', () => {
  it('returns ~72% likelyAvailable for S1 during evening hub window', () => {
    const s1 = STATIONS.find((s) => s.id === 'S1')!;
    const res = predictAvailability(s1, 7, 18);
    expect(res.probability).toBe(72);
    expect(res.labelKey).toBe('likelyAvailable');
    expect(res.confidence).toBe('high');
  });

  it('returns low confidence for stale unverified station S3', () => {
    const s3 = STATIONS.find((s) => s.id === 'S3')!;
    const res = predictAvailability(s3, 16, 18);
    expect(res.confidence).toBe('low');
    expect(res.probability).toBeLessThanOrEqual(64);
  });

  it('returns 0% for out-of-service station S6', () => {
    const s6 = STATIONS.find((s) => s.id === 'S6')!;
    const res = predictAvailability(s6, 22, 14);
    expect(res.probability).toBe(0);
    expect(res.labelKey).toBe('likelyBusy');
  });
});

describe('adjustedChargeTime', () => {
  it('applies no slowdown below 35°C', () => {
    const res = adjustedChargeTime(38, 28);
    expect(res.factor).toBe(1.0);
    expect(res.adjustedMinutes).toBe(38);
    expect(res.isHeatAffected).toBe(false);
  });

  it('applies 1.10 factor between 35°C and 39°C', () => {
    const res = adjustedChargeTime(40, 37);
    expect(res.factor).toBe(1.1);
    expect(res.adjustedMinutes).toBe(44);
  });

  it('matches Part A example: 38 min at 42°C becomes 46 min', () => {
    const res = adjustedChargeTime(38, 42);
    expect(res.factor).toBe(1.2);
    expect(res.adjustedMinutes).toBe(46);
    expect(res.isHeatAffected).toBe(true);
  });

  it('applies 1.30 factor above 45°C', () => {
    const res = adjustedChargeTime(40, 47);
    expect(res.factor).toBe(1.3);
    expect(res.adjustedMinutes).toBe(52);
  });
});

describe('recommendStation', () => {
  it('recommends EVPlugin C-Scheme Hub (S1) as best overall', () => {
    const top = recommendStation(STATIONS);
    expect(top).not.toBeNull();
    expect(top!.station.id).toBe('S1');
  });

  it('excludes out-of-service stations from ranked recommendations', () => {
    const ranked = rankStations(STATIONS);
    expect(ranked.some((r) => r.station.status === 'out_of_service')).toBe(false);
  });
});

describe('estimateCost & taper curve', () => {
  it('uses DC rate ₹18/kWh for 60 kW charger and AC ₹12/kWh for 22 kW charger', () => {
    const dc = CHARGERS.find((c) => c.id === 'S1-B2')!;
    const ac = CHARGERS.find((c) => c.id === 'S1-A1')!;
    const dcEst = estimateSession(dc, VEHICLE_NEXON, JAIPUR_TARIFF, 20, 80, 42);
    const acEst = estimateSession(ac, VEHICLE_NEXON, JAIPUR_TARIFF, 20, 80, 28);

    expect(dcEst.ratePerKWh).toBe(18);
    expect(acEst.ratePerKWh).toBe(12);
    expect(dcEst.heatAdjustedMinutes).toBeGreaterThan(dcEst.baseMinutes);
  });

  it('tapers power linearly above 60% SoC down to 40% at 80% SoC', () => {
    expect(computeEffectiveKW(60, 50, 50)).toBe(50);
    expect(computeEffectiveKW(60, 50, 60)).toBe(50);
    expect(computeEffectiveKW(60, 50, 80)).toBeCloseTo(20, 1);
  });
});
