import { ErrorCode } from '../state/types';
import { computeEffectiveKW } from '../logic/estimateCost';
import { getHeatFactor } from '../logic/adjustedChargeTime';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface ChargingTickInput {
  chargerKW: number;
  vehicleMaxAcceptKW: number;
  batteryKWh: number;
  startPercent: number;
  currentPercent: number;
  targetPercent: number;
  ambientC: number;
  ratePerKWh: number;
  currentEnergyKWh: number;
  speedScale: 1 | 5 | 20;
  maxSpendINR: number | null;
}

export interface ChargingTickOutput {
  energyKWh: number;
  costINR: number;
  percent: number;
  speedKW: number;
  remainingMin: number;
  simSecondsAdded: number;
  completedReason?: 'target' | 'spend_cap';
}

export function simSecondsPerTick(speedScale: 1 | 5 | 20): number {
  if (speedScale === 1) return 6;
  if (speedScale === 5) return 30;
  return 120;
}

export const chargingService = {
  async initiateSession(
    chargerId: string,
    shouldFail = false,
  ): Promise<{ ok: boolean; chargerId: string; error?: ErrorCode }> {
    await delay(700);
    if (shouldFail) {
      return { ok: false, chargerId, error: 'INITIATION_FAILED' };
    }
    return { ok: true, chargerId };
  },

  computeNextTick(input: ChargingTickInput): ChargingTickOutput {
    const dt = simSecondsPerTick(input.speedScale);
    const baseSpeed = computeEffectiveKW(
      input.chargerKW,
      input.vehicleMaxAcceptKW,
      input.currentPercent,
    );
    const heatFactor = getHeatFactor(input.ambientC);
    const actualSpeed = Number((baseSpeed / heatFactor).toFixed(1));

    const addedEnergy = (actualSpeed * dt) / 3600;
    let nextEnergy = input.currentEnergyKWh + addedEnergy;
    let nextCost = nextEnergy * input.ratePerKWh;
    let nextPercent = input.startPercent + (nextEnergy / input.batteryKWh) * 100;
    let completedReason: 'target' | 'spend_cap' | undefined;

    if (input.maxSpendINR !== null && nextCost >= input.maxSpendINR) {
      nextCost = input.maxSpendINR;
      nextEnergy = nextCost / input.ratePerKWh;
      nextPercent = Math.min(
        input.targetPercent,
        input.startPercent + (nextEnergy / input.batteryKWh) * 100,
      );
      completedReason = 'spend_cap';
    } else if (nextPercent >= input.targetPercent) {
      nextPercent = input.targetPercent;
      nextEnergy = ((nextPercent - input.startPercent) / 100) * input.batteryKWh;
      nextCost = nextEnergy * input.ratePerKWh;
      completedReason = 'target';
    }

    const remainingPct = Math.max(0, input.targetPercent - nextPercent);
    const remainingEnergy = (remainingPct / 100) * input.batteryKWh;
    const endSpeed =
      computeEffectiveKW(
        input.chargerKW,
        input.vehicleMaxAcceptKW,
        input.targetPercent,
      ) / heatFactor;
    const avgRemainingSpeed = Math.max(3, (actualSpeed + endSpeed) / 2);
    const remainingMin =
      remainingEnergy <= 0.01 ? 0 : Math.max(1, Math.round((remainingEnergy / avgRemainingSpeed) * 60));

    return {
      energyKWh: Number(nextEnergy.toFixed(2)),
      costINR: Math.round(nextCost),
      percent: Number(nextPercent.toFixed(1)),
      speedKW: actualSpeed,
      remainingMin,
      simSecondsAdded: dt,
      completedReason,
    };
  },
};
