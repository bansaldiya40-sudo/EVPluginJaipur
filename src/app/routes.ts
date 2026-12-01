import { Screen } from '../state/types';

export interface ParsedRoute {
  screen: Screen;
  stationId?: string;
}

export function parseHash(hash: string): ParsedRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home') {
    return { screen: 'home' };
  }
  if (clean.startsWith('station/')) {
    const id = clean.slice('station/'.length);
    return { screen: 'station', stationId: id || undefined };
  }
  if (clean === 'station') {
    return { screen: 'station' };
  }
  if (clean === 'pay') {
    return { screen: 'pay' };
  }
  if (clean === 'live') {
    return { screen: 'live' };
  }
  if (clean === 'receipts') {
    return { screen: 'receipts' };
  }
  if (clean === 'help') {
    return { screen: 'help' };
  }
  return { screen: 'home' };
}

export function buildHash(screen: Screen, stationId?: string | null): string {
  if (screen === 'station' && stationId) {
    return `#/station/${stationId}`;
  }
  return `#/${screen}`;
}
