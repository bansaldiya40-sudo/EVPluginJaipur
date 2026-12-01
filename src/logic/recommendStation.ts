import { Station } from '../state/types';

export interface StationScoreBreakdown {
  station: Station;
  totalScore: number; // 0..100
  proximity: number; // 0..1
  reliability: number; // 0..1
  availabilityNow: number; // 0..1
  amenities: number; // 0..1
}

export function scoreStation(station: Station): StationScoreBreakdown {
  if (station.status === 'out_of_service') {
    return {
      station,
      totalScore: 0,
      proximity: 0,
      reliability: 0,
      availabilityNow: 0,
      amenities: 0,
    };
  }

  const proximity = Math.max(0, Math.min(1, 1 - station.distanceKm / 15));
  const reliability = Math.max(0, Math.min(1, station.reliabilityPct / 100));

  let availabilityNow =
    station.totalChargers > 0 ? station.freeChargers / station.totalChargers : 0;
  if (station.status === 'unverified') {
    availabilityNow *= 0.55;
  }

  const amenityKeys = ['shade', 'restrooms', 'cafe', 'acLounge'] as const;
  const confirmedCount = amenityKeys.filter(
    (k) => station.amenities[k].state === 'confirmed',
  ).length;
  const amenities = confirmedCount / amenityKeys.length;

  const weighted =
    0.4 * proximity +
    0.35 * reliability +
    0.15 * availabilityNow +
    0.1 * amenities;

  return {
    station,
    totalScore: Math.round(weighted * 100),
    proximity,
    reliability,
    availabilityNow,
    amenities,
  };
}

export function recommendStation(stations: Station[]): StationScoreBreakdown | null {
  const scored = rankStations(stations);
  return scored.length > 0 ? scored[0] : null;
}

export function rankStations(stations: Station[]): StationScoreBreakdown[] {
  return stations
    .filter((s) => s.status !== 'out_of_service')
    .map(scoreStation)
    .sort((a, b) => b.totalScore - a.totalScore);
}
