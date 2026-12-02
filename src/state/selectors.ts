import { AppState, Charger, Station } from './types';
import { STATIONS } from '../data/stations';
import { CHARGERS } from '../data/chargers';
import { rankStations, recommendStation } from '../logic/recommendStation';
import { estimateTravelMinutes, haversineKm } from '../logic/distanceEta';

export function withUserDistances(
  stations: Station[],
  userLocation: AppState['userLocation'],
): Station[] {
  if (!userLocation.isLiveGps) return stations;
  return stations.map((st) => {
    const distanceKm = haversineKm(userLocation.lat, userLocation.lng, st.lat, st.lng);
    const etaMin = estimateTravelMinutes(distanceKm);
    return {
      ...st,
      distanceKm,
      etaMin,
    };
  });
}

export function selectFilteredStations(state: AppState): Station[] {
  const q = state.filters.query.trim().toLowerCase();
  const stationsWithDistance = withUserDistances(STATIONS, state.userLocation);

  const list = stationsWithDistance.filter((s) => {
    if (state.filters.shadedOnly && s.amenities.shade.state !== 'confirmed') {
      return false;
    }
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.nameHi.toLowerCase().includes(q) ||
      s.locality.toLowerCase().includes(q) ||
      s.localityHi.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q) ||
      s.addressHi.toLowerCase().includes(q)
    );
  });

  const sorted = [...list];
  if (state.filters.sort === 'nearest') {
    sorted.sort((a, b) => a.distanceKm - b.distanceKm);
  } else if (state.filters.sort === 'fastest') {
    sorted.sort((a, b) => b.maxKW - a.maxKW || a.distanceKm - b.distanceKm);
  } else if (state.filters.sort === 'reliable') {
    sorted.sort((a, b) => b.reliabilityPct - a.reliabilityPct || a.distanceKm - b.distanceKm);
  }
  return sorted;
}

export function selectRecommendedStation(stations: Station[] = STATIONS) {
  return recommendStation(stations);
}

export function selectAlternativeStations(
  excludeId: string,
  limit = 2,
  userLocation?: AppState['userLocation'],
): Station[] {
  const pool = userLocation ? withUserDistances(STATIONS, userLocation) : STATIONS;
  return rankStations(pool)
    .filter((item) => item.station.id !== excludeId)
    .slice(0, limit)
    .map((item) => item.station);
}

export function selectStationById(
  id: string | null,
  userLocation?: AppState['userLocation'],
): Station | null {
  if (!id) return null;
  const st = STATIONS.find((s) => s.id === id) ?? null;
  if (!st || !userLocation?.isLiveGps) return st;
  const distanceKm = haversineKm(userLocation.lat, userLocation.lng, st.lat, st.lng);
  return {
    ...st,
    distanceKm,
    etaMin: estimateTravelMinutes(distanceKm),
  };
}

export function selectChargersForStation(stationId: string | null): Charger[] {
  if (!stationId) return [];
  return CHARGERS.filter((c) => c.stationId === stationId);
}

export function selectChargerById(id: string | null): Charger | null {
  if (!id) return null;
  return CHARGERS.find((c) => c.id === id) ?? null;
}

export function isChargerCompatible(
  charger: Charger,
  vehicleConnectors: AppState['vehicle']['connectorTypes'],
): boolean {
  return vehicleConnectors.includes(charger.connector);
}
