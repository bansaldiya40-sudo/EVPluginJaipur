export interface HeatAdjustedResult {
  baseMinutes: number;
  adjustedMinutes: number;
  factor: number;
  impactPct: number;
  isHeatAffected: boolean;
}

export function getHeatFactor(ambientC: number): number {
  if (ambientC < 35) return 1.0;
  if (ambientC < 40) return 1.1;
  if (ambientC <= 45) return 1.2;
  return 1.3;
}

export function adjustedChargeTime(
  baseMinutes: number,
  ambientC: number,
): HeatAdjustedResult {
  const safeBase = Math.max(1, Math.round(baseMinutes));
  const factor = getHeatFactor(ambientC);
  const adjustedMinutes = Math.round(safeBase * factor);
  const impactPct = factor > 1 ? Math.round((1 - 1 / factor) * 100) : 0;

  return {
    baseMinutes: safeBase,
    adjustedMinutes,
    factor,
    impactPct,
    isHeatAffected: factor > 1,
  };
}
