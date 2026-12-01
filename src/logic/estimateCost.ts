import { Charger, Tariff, VehicleProfile } from '../state/types';
import { adjustedChargeTime } from './adjustedChargeTime';

export interface SessionEstimate {
  energyKWh: number;
  ratePerKWh: number;
  estimatedCostINR: number;
  baseMinutes: number;
  heatAdjustedMinutes: number;
  heatImpactPct: number;
  effectivePeakKW: number;
}

export function getRateForCharger(chargerKW: number, tariff: Tariff): number {
  return chargerKW >= 25 ? tariff.dcRateINR : tariff.acRateINR;
}

export function computeEffectiveKW(
  chargerKW: number,
  vehicleMaxAcceptKW: number,
  currentPercent: number,
): number {
  const peak = Math.min(chargerKW, vehicleMaxAcceptKW);
  if (currentPercent <= 60) {
    return peak;
  }
  const progressAbove60 = Math.min(1, Math.max(0, (currentPercent - 60) / 20));
  // Linear taper from 100% at 60% SoC down to 40% at 80% SoC
  const taperFactor = 1 - 0.6 * progressAbove60;
  return Math.max(3, peak * taperFactor);
}

export function estimateSession(
  charger: Charger,
  vehicle: VehicleProfile,
  tariff: Tariff,
  startPercent: number,
  targetPercent: number,
  ambientC: number,
): SessionEstimate {
  const pctDelta = Math.max(1, targetPercent - startPercent);
  const energyKWh = Number(((pctDelta / 100) * vehicle.batteryKWh).toFixed(1));
  const ratePerKWh = getRateForCharger(charger.kW, tariff);
  const estimatedCostINR = Math.round(energyKWh * ratePerKWh);
  const effectivePeakKW = Math.min(charger.kW, vehicle.maxAcceptKW);

  // Average effective power accounting for taper above 60%
  let avgKW = effectivePeakKW;
  if (targetPercent > 60) {
    const pre60 = Math.max(0, 60 - startPercent);
    const post60 = Math.max(0, targetPercent - Math.max(startPercent, 60));
    const total = pre60 + post60;
    if (total > 0) {
      avgKW = (pre60 * effectivePeakKW + post60 * effectivePeakKW * 0.7) / total;
    }
  }

  const baseMinutes = Math.max(4, Math.round((energyKWh / avgKW) * 60));
  const heat = adjustedChargeTime(baseMinutes, ambientC);

  return {
    energyKWh,
    ratePerKWh,
    estimatedCostINR,
    baseMinutes: heat.baseMinutes,
    heatAdjustedMinutes: heat.adjustedMinutes,
    heatImpactPct: heat.impactPct,
    effectivePeakKW,
  };
}

export function estimateCo2AvoidedKg(energyKWh: number): number {
  // Conservative illustrative estimate vs. petrol equivalent (net of grid mix)
  return Number((energyKWh * 0.62).toFixed(1));
}
