import { STATIONS } from '../data/stations';
import { CHARGERS } from '../data/chargers';
import { Station, Charger } from '../state/types';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const stationService = {
  async listStations(options?: { simulateDelayMs?: number; offline?: boolean }): Promise<Station[]> {
    const ms = options?.simulateDelayMs ?? 450;
    await delay(ms);
    if (options?.offline) {
      // Return cached local snapshot with slightly older timestamp feel
      return STATIONS.map((s) => ({ ...s }));
    }
    return STATIONS.map((s) => ({ ...s }));
  },

  async getStationById(id: string, simulateDelayMs = 200): Promise<Station | null> {
    await delay(simulateDelayMs);
    return STATIONS.find((s) => s.id === id) ?? null;
  },

  async getChargersForStation(stationId: string, simulateDelayMs = 150): Promise<Charger[]> {
    await delay(simulateDelayMs);
    return CHARGERS.filter((c) => c.stationId === stationId);
  },

  async reportBlockedBay(chargerId: string): Promise<{ ok: boolean; chargerId: string }> {
    await delay(300);
    return { ok: true, chargerId };
  },

  async notifyWhenOnline(stationId: string): Promise<{ ok: boolean; stationId: string }> {
    await delay(250);
    return { ok: true, stationId };
  },
};
