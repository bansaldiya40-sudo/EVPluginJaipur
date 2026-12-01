import { STATIONS } from '../data/stations';
import { StationStatus, DataSource } from '../state/types';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface AvailabilitySnapshot {
  stationId: string;
  status: StationStatus;
  freeChargers: number;
  source: DataSource;
  lastUpdatedMin: number;
}

export const availabilityService = {
  async refreshAvailability(
    stationId: string,
    offline = false,
  ): Promise<AvailabilitySnapshot | null> {
    await delay(450);
    const st = STATIONS.find((s) => s.id === stationId);
    if (!st) return null;
    if (offline) {
      return {
        stationId: st.id,
        status: st.status,
        freeChargers: st.freeChargers,
        source: 'reported',
        lastUpdatedMin: st.lastUpdatedMin + 12,
      };
    }
    return {
      stationId: st.id,
      status: st.status,
      freeChargers: st.freeChargers,
      source: st.source,
      lastUpdatedMin: st.status === 'unverified' ? 12 : 1,
    };
  },
};
