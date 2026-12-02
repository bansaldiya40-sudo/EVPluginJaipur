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

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  // Multiply by ~1.28 urban road winding factor for Jaipur city streets
  return Number((R * c * 1.28).toFixed(1));
}

export function estimateTravelMinutes(distanceKm: number): number {
  // Average Jaipur urban speed ~22 km/h + 2 min signal buffer
  return Math.max(2, Math.round((distanceKm / 22) * 60 + 2));
}

export function buildGoogleMapsDirectionsUrl(params: {
  destLat: number;
  destLng: number;
  originLat?: number;
  originLng?: number;
}): string {
  const base = 'https://www.google.com/maps/dir/?api=1';
  const dest = `&destination=${params.destLat},${params.destLng}&travelmode=driving`;
  if (params.originLat !== undefined && params.originLng !== undefined) {
    return `${base}&origin=${params.originLat},${params.originLng}${dest}`;
  }
  return `${base}${dest}`;
}
