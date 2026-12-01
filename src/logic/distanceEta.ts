export function formatArrivalClock(etaMinutes: number, baseHour = 18, baseMin = 35): string {
  const totalMins = baseHour * 60 + baseMin + Math.max(0, Math.round(etaMinutes));
  const h24 = Math.floor(totalMins / 60) % 24;
  const mins = totalMins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins.toString().padStart(2, '0')} ${period}`;
}

export function formatDurationMmSs(totalMinutes: number): string {
  const rounded = Math.max(0, Math.round(totalMinutes));
  return `${rounded}`;
}

export function computeRangeKm(batteryPercent: number, batteryKWh: number): number {
  // ~7.9 km per kWh realistic Jaipur city EV efficiency
  return Math.round((batteryPercent / 100) * batteryKWh * 7.9);
}
