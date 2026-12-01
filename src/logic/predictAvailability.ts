import { Station } from '../state/types';

export type ConfidenceLevel = 'high' | 'medium' | 'low';
export type AvailabilityLabelKey = 'likelyAvailable' | 'moderatelyAvailable' | 'likelyBusy';

export interface AvailabilityPrediction {
  probability: number; // 0..100 integer
  confidence: ConfidenceLevel;
  labelKey: AvailabilityLabelKey;
  basis: {
    arrivalHour: number;
    hourlyOccupancy: number;
    reliabilityPct: number;
    lastUpdatedMin: number;
  };
}

export function predictAvailability(
  station: Station,
  etaMinutes: number,
  hourOfDay: number,
): AvailabilityPrediction {
  const safeHour = ((Math.floor(hourOfDay) % 24) + 24) % 24;
  const arrivalHour = (safeHour + Math.floor(Math.max(0, etaMinutes) / 60)) % 24;
  const occ = station.hourlyOccupancy[arrivalHour] ?? 0.5;
  const reliabilityFactor = 0.5 + 0.5 * (station.reliabilityPct / 100);

  let rawProb = (1 - occ) * reliabilityFactor * 100;

  if (station.status === 'out_of_service') {
    rawProb = 0;
  } else if (station.status === 'occupied' && station.freeChargers === 0) {
    rawProb = Math.min(rawProb, 42);
  } else if (station.status === 'unverified') {
    rawProb = Math.min(rawProb, 64);
  }

  const probability = Math.max(0, Math.min(99, Math.round(rawProb)));

  let confidence: ConfidenceLevel = 'low';
  if (station.lastUpdatedMin < 5) {
    confidence = 'high';
  } else if (station.lastUpdatedMin < 30) {
    confidence = 'medium';
  }

  let labelKey: AvailabilityLabelKey = 'likelyBusy';
  if (probability >= 65) {
    labelKey = 'likelyAvailable';
  } else if (probability >= 40) {
    labelKey = 'moderatelyAvailable';
  }

  return {
    probability,
    confidence,
    labelKey,
    basis: {
      arrivalHour,
      hourlyOccupancy: occ,
      reliabilityPct: station.reliabilityPct,
      lastUpdatedMin: station.lastUpdatedMin,
    },
  };
}
