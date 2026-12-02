import {
  AppState,
  Charger,
  ConnectionStepStatus,
  ErrorCode,
  Language,
  NetworkStatus,
  Receipt,
  ScenarioId,
  Screen,
  SortOption,
} from './types';
import { VEHICLE_FLEET, VEHICLE_NEXON } from '../data/vehicles';
import { INITIAL_RECEIPTS } from '../data/tariffs';
import { computeRangeKm } from '../logic/distanceEta';
import { estimateCo2AvoidedKg } from '../logic/estimateCost';
import { CHARGERS } from '../data/chargers';
import { STATIONS } from '../data/stations';
import { getRateForCharger } from '../logic/estimateCost';
import { JAIPUR_TARIFF } from '../data/tariffs';

export function createInitialState(): AppState {
  return {
    language: 'en',
    network: 'online',
    route: 'home',
    userLocation: {
      lat: 26.898,
      lng: 75.792,
      label: 'MI Road, Jaipur',
      labelHi: 'एमआई रोड, जयपुर',
    },
    vehicle: { ...VEHICLE_NEXON },
    filters: {
      sort: 'nearest',
      query: '',
      shadedOnly: false,
      compatibleOnly: false,
    },
    selectedStationId: 'S1',
    selectedChargerId: 'S1-B2',
    connectionStatus: 'idle',
    checkout: {
      method: null,
      upiId: 'driver@okbank',
      maxSpendINR: 500,
      status: 'idle',
      offlineQueued: false,
    },
    session: {
      status: 'idle',
      stationId: null,
      chargerId: null,
      startedAt: null,
      startPercent: VEHICLE_NEXON.batteryPercent,
      targetPercent: 80,
      energyKWh: 0,
      costINR: 0,
      percent: VEHICLE_NEXON.batteryPercent,
      speedKW: 0,
      ambientC: 42,
      elapsedSimSec: 0,
      remainingMin: 0,
      speedScale: 5,
    },
    receipts: [...INITIAL_RECEIPTS],
    activeReceiptId: null,
    scenario: null,
    ambientC: 42,
    demoGuideDismissed: false,
    beforeAfterMode: 'after',
    notifiedStationIds: [],
    reportedBlockedBayIds: [],
    failureInjection: {
      qrFail: false,
      upiFail: false,
      initFail: false,
    },
    stationsLoading: true,
    stationDetailLoading: false,
    cachedAgeMin: 12,
    tapCount: 0,
  };
}

export type AppAction =
  | { type: 'SET_LANGUAGE'; language: Language }
  | { type: 'SET_NETWORK'; network: NetworkStatus }
  | {
      type: 'SET_USER_LOCATION';
      lat: number;
      lng: number;
      label: string;
      labelHi: string;
      isLiveGps: boolean;
    }
  | { type: 'NAVIGATE'; route: Screen; stationId?: string | null; countTap?: boolean }
  | { type: 'SET_STATIONS_LOADING'; loading: boolean }
  | { type: 'SET_STATION_DETAIL_LOADING'; loading: boolean }
  | { type: 'SET_QUERY'; query: string }
  | { type: 'SET_SORT'; sort: SortOption }
  | { type: 'TOGGLE_SHADED_ONLY'; value?: boolean }
  | { type: 'TOGGLE_COMPATIBLE_ONLY'; value?: boolean }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'SELECT_STATION'; stationId: string | null }
  | { type: 'SELECT_CHARGER'; chargerId: string | null; countTap?: boolean }
  | { type: 'SET_CONNECTION_STATUS'; status: ConnectionStepStatus }
  | { type: 'SET_PAYMENT_METHOD'; method: 'upi' | 'fleet' | null; countTap?: boolean }
  | { type: 'SET_UPI_ID'; upiId: string }
  | { type: 'SET_MAX_SPEND'; maxSpendINR: number | null }
  | {
      type: 'SET_CHECKOUT_STATUS';
      status: 'idle' | 'processing' | 'success' | 'failed';
      error?: ErrorCode;
      offlineQueued?: boolean;
    }
  | { type: 'SET_TARGET_PERCENT'; targetPercent: number }
  | { type: 'SET_AMBIENT_TEMP'; ambientC: number }
  | { type: 'START_INITIATING'; stationId: string; chargerId: string }
  | { type: 'START_CHARGING'; speedKW: number; remainingMin: number }
  | {
      type: 'TICK_CHARGING';
      energyKWh: number;
      costINR: number;
      percent: number;
      speedKW: number;
      remainingMin: number;
      simSecondsAdded: number;
      completedReason?: 'target' | 'spend_cap';
    }
  | { type: 'COMPLETE_SESSION'; reason: 'target' | 'user' | 'spend_cap' }
  | { type: 'FAIL_SESSION'; error: ErrorCode }
  | { type: 'SET_SPEED_SCALE'; speedScale: 1 | 5 | 20 }
  | { type: 'VIEW_RECEIPT'; receiptId: string; countTap?: boolean }
  | { type: 'SET_VEHICLE_PROFILE'; profile: 'nexon' | 'fleet' }
  | { type: 'DISMISS_DEMO_GUIDE' }
  | { type: 'SET_BEFORE_AFTER'; mode: 'before' | 'after' }
  | { type: 'NOTIFY_STATION_ONLINE'; stationId: string }
  | { type: 'REPORT_BLOCKED_BAY'; chargerId: string }
  | { type: 'SET_FAILURE_INJECTION'; patch: Partial<AppState['failureInjection']> }
  | { type: 'TRIGGER_SCENARIO'; scenario: ScenarioId }
  | { type: 'INCREMENT_TAP' }
  | { type: 'RESET_DEMO' };

function buildReceiptFromSession(state: AppState): Receipt | null {
  const { session, vehicle, checkout, language } = state;
  if (!session.stationId || !session.chargerId) return null;

  const station = STATIONS.find((s) => s.id === session.stationId);
  const charger: Charger | undefined = CHARGERS.find((c) => c.id === session.chargerId);
  if (!station || !charger) return null;

  const rate = getRateForCharger(charger.kW, JAIPUR_TARIFF);
  const durationMin = Math.max(1, Math.round(session.elapsedSimSec / 60));
  const avgSpeedKW =
    durationMin > 0 ? Number(((session.energyKWh / durationMin) * 60).toFixed(1)) : session.speedKW;
  const co2 = estimateCo2AvoidedKg(session.energyKWh);

  const paymentMasked =
    checkout.method === 'fleet'
      ? `${vehicle.fleetCompany ?? 'Fleet Account'} (${vehicle.driverName ?? 'Driver'})`
      : `UPI ••••@${checkout.upiId.split('@')[1] ?? 'okbank'}`;

  const nowStrEn = 'Today, ' + new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  const nowStrHi = 'आज, ' + new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

  return {
    id: `rcpt-${Date.now()}`,
    receiptNumber: `EVJ-2026-${String(Date.now()).slice(-4)}`,
    dateLabel: nowStrEn,
    dateLabelHi: nowStrHi,
    stationId: station.id,
    stationName: station.name,
    stationNameHi: station.nameHi,
    locality: station.locality,
    localityHi: station.localityHi,
    chargerLabel: charger.label,
    connector: charger.connector,
    vehicleName: language === 'hi' ? vehicle.nameHi : vehicle.name,
    startPercent: Math.round(session.startPercent),
    endPercent: Math.round(session.percent),
    energyKWh: Number(session.energyKWh.toFixed(2)),
    ratePerKWh: rate,
    durationMin,
    avgSpeedKW: avgSpeedKW > 0 ? avgSpeedKW : Math.min(charger.kW, vehicle.maxAcceptKW),
    totalINR: Math.round(session.costINR),
    co2AvoidedKg: co2,
    paymentMasked,
    paymentMaskedHi: paymentMasked,
  };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LANGUAGE':
      return { ...state, language: action.language };

    case 'SET_NETWORK':
      return { ...state, network: action.network };

    case 'SET_USER_LOCATION':
      return {
        ...state,
        userLocation: {
          lat: action.lat,
          lng: action.lng,
          label: action.label,
          labelHi: action.labelHi,
          isLiveGps: action.isLiveGps,
        },
      };

    case 'NAVIGATE': {
      const nextTap = action.countTap ? state.tapCount + 1 : state.tapCount;
      return {
        ...state,
        route: action.route,
        selectedStationId:
          action.stationId !== undefined ? action.stationId : state.selectedStationId,
        tapCount: nextTap,
      };
    }

    case 'SET_STATIONS_LOADING':
      return { ...state, stationsLoading: action.loading };

    case 'SET_STATION_DETAIL_LOADING':
      return { ...state, stationDetailLoading: action.loading };

    case 'SET_QUERY':
      return { ...state, filters: { ...state.filters, query: action.query } };

    case 'SET_SORT':
      return { ...state, filters: { ...state.filters, sort: action.sort } };

    case 'TOGGLE_SHADED_ONLY':
      return {
        ...state,
        filters: {
          ...state.filters,
          shadedOnly: action.value !== undefined ? action.value : !state.filters.shadedOnly,
        },
      };

    case 'TOGGLE_COMPATIBLE_ONLY':
      return {
        ...state,
        filters: {
          ...state.filters,
          compatibleOnly:
            action.value !== undefined ? action.value : !state.filters.compatibleOnly,
        },
      };

    case 'CLEAR_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, query: '', shadedOnly: false, compatibleOnly: false },
      };

    case 'SELECT_STATION': {
      const nextId = action.stationId;
      if (nextId === state.selectedStationId && state.selectedChargerId) {
        return state;
      }
      const defaultCharger = nextId
        ? CHARGERS.find(
            (c) =>
              c.stationId === nextId &&
              c.status === 'available' &&
              state.vehicle.connectorTypes.includes(c.connector),
          )?.id ?? null
        : null;
      return {
        ...state,
        selectedStationId: nextId,
        selectedChargerId: defaultCharger,
      };
    }

    case 'SELECT_CHARGER':
      return {
        ...state,
        selectedChargerId: action.chargerId,
        connectionStatus: 'idle',
        checkout: { ...state.checkout, status: 'idle', error: undefined },
        tapCount: action.countTap ? state.tapCount + 1 : state.tapCount,
      };

    case 'SET_CONNECTION_STATUS':
      return { ...state, connectionStatus: action.status };

    case 'SET_PAYMENT_METHOD':
      return {
        ...state,
        checkout: {
          ...state.checkout,
          method: action.method,
          status: 'idle',
          error: undefined,
        },
        tapCount: action.countTap ? state.tapCount + 1 : state.tapCount,
      };

    case 'SET_UPI_ID':
      return { ...state, checkout: { ...state.checkout, upiId: action.upiId } };

    case 'SET_MAX_SPEND':
      return { ...state, checkout: { ...state.checkout, maxSpendINR: action.maxSpendINR } };

    case 'SET_CHECKOUT_STATUS':
      return {
        ...state,
        checkout: {
          ...state.checkout,
          status: action.status,
          error: action.error,
          offlineQueued: action.offlineQueued ?? state.checkout.offlineQueued,
        },
      };

    case 'SET_TARGET_PERCENT':
      return {
        ...state,
        session: { ...state.session, targetPercent: action.targetPercent },
      };

    case 'SET_AMBIENT_TEMP':
      return {
        ...state,
        ambientC: action.ambientC,
        session: { ...state.session, ambientC: action.ambientC },
      };

    case 'START_INITIATING':
      return {
        ...state,
        session: {
          ...state.session,
          status: 'initiating',
          stationId: action.stationId,
          chargerId: action.chargerId,
          startedAt: Date.now(),
          startPercent: state.vehicle.batteryPercent,
          energyKWh: 0,
          costINR: 0,
          percent: state.vehicle.batteryPercent,
          speedKW: 0,
          ambientC: state.ambientC,
          elapsedSimSec: 0,
          remainingMin: 28,
          error: undefined,
          stopReason: undefined,
        },
      };

    case 'START_CHARGING':
      return {
        ...state,
        session: {
          ...state.session,
          status: 'charging',
          speedKW: action.speedKW,
          remainingMin: action.remainingMin,
        },
      };

    case 'TICK_CHARGING': {
      const nextPercent = action.percent;
      const nextRange = computeRangeKm(nextPercent, state.vehicle.batteryKWh);
      const nextState: AppState = {
        ...state,
        vehicle: {
          ...state.vehicle,
          batteryPercent: Math.round(nextPercent),
          rangeKm: nextRange,
        },
        session: {
          ...state.session,
          energyKWh: action.energyKWh,
          costINR: action.costINR,
          percent: nextPercent,
          speedKW: action.speedKW,
          remainingMin: action.remainingMin,
          elapsedSimSec: state.session.elapsedSimSec + action.simSecondsAdded,
        },
      };

      if (action.completedReason) {
        const receipt = buildReceiptFromSession(nextState);
        return {
          ...nextState,
          session: {
            ...nextState.session,
            status: 'completed',
            stopReason: action.completedReason,
            remainingMin: 0,
          },
          receipts: receipt ? [receipt, ...nextState.receipts] : nextState.receipts,
          activeReceiptId: receipt ? receipt.id : nextState.activeReceiptId,
        };
      }

      return nextState;
    }

    case 'COMPLETE_SESSION': {
      const receipt = buildReceiptFromSession(state);
      return {
        ...state,
        session: {
          ...state.session,
          status: 'completed',
          stopReason: action.reason,
          remainingMin: 0,
        },
        receipts: receipt ? [receipt, ...state.receipts] : state.receipts,
        activeReceiptId: receipt ? receipt.id : state.activeReceiptId,
      };
    }

    case 'FAIL_SESSION':
      return {
        ...state,
        session: {
          ...state.session,
          status: 'failed',
          error: action.error,
        },
      };

    case 'SET_SPEED_SCALE':
      return {
        ...state,
        session: { ...state.session, speedScale: action.speedScale },
      };

    case 'VIEW_RECEIPT':
      return {
        ...state,
        activeReceiptId: action.receiptId,
        route: 'receipts',
        tapCount: action.countTap ? state.tapCount + 1 : state.tapCount,
      };

    case 'SET_VEHICLE_PROFILE': {
      const v = action.profile === 'fleet' ? { ...VEHICLE_FLEET } : { ...VEHICLE_NEXON };
      return {
        ...state,
        vehicle: v,
        language: action.profile === 'fleet' ? 'hi' : 'en',
        session: {
          ...state.session,
          startPercent: v.batteryPercent,
          percent: v.batteryPercent,
        },
      };
    }

    case 'DISMISS_DEMO_GUIDE':
      return { ...state, demoGuideDismissed: true };

    case 'SET_BEFORE_AFTER':
      return { ...state, beforeAfterMode: action.mode };

    case 'NOTIFY_STATION_ONLINE':
      if (state.notifiedStationIds.includes(action.stationId)) return state;
      return {
        ...state,
        notifiedStationIds: [...state.notifiedStationIds, action.stationId],
      };

    case 'REPORT_BLOCKED_BAY':
      if (state.reportedBlockedBayIds.includes(action.chargerId)) return state;
      return {
        ...state,
        reportedBlockedBayIds: [...state.reportedBlockedBayIds, action.chargerId],
      };

    case 'SET_FAILURE_INJECTION':
      return {
        ...state,
        failureInjection: { ...state.failureInjection, ...action.patch },
      };

    case 'INCREMENT_TAP':
      return { ...state, tapCount: state.tapCount + 1 };

    case 'TRIGGER_SCENARIO': {
      const base = createInitialState();
      base.stationsLoading = false;
      base.scenario = action.scenario;

      switch (action.scenario) {
        case 'petrol_blocking':
          return {
            ...base,
            route: 'station',
            selectedStationId: 'S4',
            selectedChargerId: 'S4-B3',
          };

        case 'out_of_service':
          return {
            ...base,
            route: 'station',
            selectedStationId: 'S6',
            selectedChargerId: null,
          };

        case 'uncertain_availability':
          return {
            ...base,
            route: 'station',
            selectedStationId: 'S3',
            selectedChargerId: 'S3-M1',
          };

        case 'basement_offline':
          return {
            ...base,
            network: 'offline',
            route: 'home',
            selectedStationId: 'S4',
          };

        case 'qr_failed':
          return {
            ...base,
            route: 'pay',
            selectedStationId: 'S1',
            selectedChargerId: 'S1-B2',
            connectionStatus: 'qr_error',
            failureInjection: { ...base.failureInjection, qrFail: true },
          };

        case 'upi_failed':
          return {
            ...base,
            route: 'pay',
            selectedStationId: 'S1',
            selectedChargerId: 'S1-B2',
            connectionStatus: 'connected',
            checkout: {
              ...base.checkout,
              method: 'upi',
              status: 'failed',
              error: 'UPI_FAILED',
            },
            failureInjection: { ...base.failureInjection, upiFail: true },
          };

        case 'incompatible_connector':
          return {
            ...base,
            route: 'station',
            selectedStationId: 'S3',
            selectedChargerId: 'S3-C1',
          };

        case 'extreme_heat':
          return {
            ...base,
            ambientC: 44,
            route: 'station',
            selectedStationId: 'S1',
            selectedChargerId: 'S1-B2',
            session: { ...base.session, ambientC: 44 },
          };

        case 'initiation_failed':
          return {
            ...base,
            route: 'live',
            selectedStationId: 'S1',
            selectedChargerId: 'S1-B2',
            connectionStatus: 'connected',
            checkout: { ...base.checkout, method: 'upi', status: 'success' },
            failureInjection: { ...base.failureInjection, initFail: true },
            session: {
              ...base.session,
              status: 'failed',
              stationId: 'S1',
              chargerId: 'S1-B2',
              error: 'INITIATION_FAILED',
            },
          };

        case 'fleet_hindi':
          return {
            ...base,
            language: 'hi',
            vehicle: { ...VEHICLE_FLEET },
            route: 'home',
            selectedStationId: 'S1',
            session: {
              ...base.session,
              startPercent: VEHICLE_FLEET.batteryPercent,
              percent: VEHICLE_FLEET.batteryPercent,
            },
          };
      }
      return base;
    }

    case 'RESET_DEMO': {
      const fresh = createInitialState();
      fresh.stationsLoading = false;
      return fresh;
    }

    default:
      return state;
  }
}
