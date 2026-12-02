export type Language = 'en' | 'hi';
export type NetworkStatus = 'online' | 'offline';
export type Screen = 'home' | 'station' | 'pay' | 'live' | 'receipts' | 'help';
export type DataSource = 'live' | 'reported' | 'estimate';

export type StationStatus = 'available' | 'unverified' | 'occupied' | 'out_of_service';
export type ChargerStatus = 'available' | 'occupied' | 'blocked' | 'out_of_service' | 'unverified';
export type ConnectorType = 'CCS2' | 'Type 2' | 'CHAdeMO';
export type AmenityState = 'confirmed' | 'unavailable' | 'unverified';
export type AmenityKey = 'shade' | 'restrooms' | 'cafe' | 'acLounge';
export type SortOption = 'nearest' | 'fastest' | 'reliable';

export type ErrorCode =
  | 'NETWORK_OFFLINE'
  | 'QR_FAILED'
  | 'UPI_FAILED'
  | 'INCOMPATIBLE_CONNECTOR'
  | 'CHARGER_BLOCKED'
  | 'STATION_OUT_OF_SERVICE'
  | 'UNCERTAIN_AVAILABILITY'
  | 'INITIATION_FAILED'
  | 'MID_SESSION_FAILED';

export type ScenarioId =
  | 'petrol_blocking'
  | 'out_of_service'
  | 'uncertain_availability'
  | 'basement_offline'
  | 'qr_failed'
  | 'upi_failed'
  | 'incompatible_connector'
  | 'extreme_heat'
  | 'initiation_failed'
  | 'fleet_hindi';

export interface AmenityInfo {
  state: AmenityState;
  verifiedDate?: string;
  noteKey?: string;
}

export interface Station {
  id: string;
  name: string;
  nameHi: string;
  locality: string;
  localityHi: string;
  address: string;
  addressHi: string;
  lat: number;
  lng: number;
  mapX: number;
  mapY: number;
  totalChargers: number;
  freeChargers: number;
  maxKW: number;
  status: StationStatus;
  source: DataSource;
  lastUpdatedMin: number;
  reliabilityPct: number;
  distanceKm: number;
  etaMin: number;
  hourlyOccupancy: number[];
  amenities: Record<AmenityKey, AmenityInfo>;
  statusNoteKey?: string;
  weakSignal?: boolean;
}

export interface Charger {
  id: string;
  stationId: string;
  label: string;
  connector: ConnectorType;
  kW: number;
  status: ChargerStatus;
  source: DataSource;
  lastUpdatedMin: number;
  blockedNoteKey?: string;
  estimatedWaitMin?: number;
}

export interface VehicleProfile {
  id: string;
  name: string;
  nameHi: string;
  batteryPercent: number;
  connectorTypes: ConnectorType[];
  batteryKWh: number;
  maxAcceptKW: number;
  rangeKm: number;
  driverName?: string;
  fleetCompany?: string;
  fleetCreditINR?: number;
}

export interface Tariff {
  dcRateINR: number;
  acRateINR: number;
  idleFeePerMinINR: number;
  idleGraceMin: number;
  taxesIncluded: boolean;
}

export interface Receipt {
  id: string;
  receiptNumber: string;
  dateLabel: string;
  dateLabelHi: string;
  stationId: string;
  stationName: string;
  stationNameHi: string;
  locality: string;
  localityHi: string;
  chargerLabel: string;
  connector: ConnectorType;
  vehicleName: string;
  startPercent: number;
  endPercent: number;
  energyKWh: number;
  ratePerKWh: number;
  durationMin: number;
  avgSpeedKW: number;
  totalINR: number;
  co2AvoidedKg: number;
  paymentMasked: string;
  paymentMaskedHi: string;
}

export interface FiltersState {
  sort: SortOption;
  query: string;
  shadedOnly: boolean;
  compatibleOnly: boolean;
}

export type ConnectionStepStatus =
  | 'idle'
  | 'scanning'
  | 'cable_detected'
  | 'connected'
  | 'not_connected'
  | 'qr_error';

export interface CheckoutState {
  method: 'upi' | 'fleet' | null;
  upiId: string;
  maxSpendINR: number | null; // null means No limit
  status: 'idle' | 'processing' | 'success' | 'failed';
  error?: ErrorCode;
  offlineQueued: boolean;
}

export type SessionStatus =
  | 'idle'
  | 'initiating'
  | 'charging'
  | 'stopping'
  | 'completed'
  | 'failed';

export interface SessionState {
  status: SessionStatus;
  stationId: string | null;
  chargerId: string | null;
  startedAt: number | null;
  startPercent: number;
  targetPercent: number;
  energyKWh: number;
  costINR: number;
  percent: number;
  speedKW: number;
  ambientC: number;
  elapsedSimSec: number;
  remainingMin: number;
  speedScale: 1 | 5 | 20;
  error?: ErrorCode;
  stopReason?: 'target' | 'user' | 'spend_cap';
}

export interface FailureInjection {
  qrFail: boolean;
  upiFail: boolean;
  initFail: boolean;
}

export interface AppState {
  language: Language;
  network: NetworkStatus;
  route: Screen;
  userLocation: { lat: number; lng: number; label: string; labelHi: string; isLiveGps?: boolean };
  vehicle: VehicleProfile;
  filters: FiltersState;
  selectedStationId: string | null;
  selectedChargerId: string | null;
  connectionStatus: ConnectionStepStatus;
  checkout: CheckoutState;
  session: SessionState;
  receipts: Receipt[];
  activeReceiptId: string | null;
  scenario: ScenarioId | null;
  ambientC: number;
  demoGuideDismissed: boolean;
  beforeAfterMode: 'after' | 'before';
  notifiedStationIds: string[];
  reportedBlockedBayIds: string[];
  failureInjection: FailureInjection;
  stationsLoading: boolean;
  stationDetailLoading: boolean;
  cachedAgeMin: number;
  tapCount: number;
}
