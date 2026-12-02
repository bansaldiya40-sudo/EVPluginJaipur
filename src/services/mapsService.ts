import { StationStatus } from '../state/types';

export interface LatLngLiteral {
  lat: number;
  lng: number;
}

export interface GMapStyleRule {
  featureType?: string;
  elementType?: string;
  stylers: Array<Record<string, string | number | boolean>>;
}

export interface GMapInstance {
  panTo: (latLng: LatLngLiteral) => void;
  setZoom: (zoom: number) => void;
  getZoom: () => number | undefined;
}

export interface GMapMarkerInstance {
  setMap: (map: GMapInstance | null) => void;
  setPosition: (latLng: LatLngLiteral) => void;
  setIcon: (icon: GMapIconSpec) => void;
  setLabel: (label: GMapMarkerLabel | null) => void;
  setZIndex: (zIndex: number) => void;
  addListener: (eventName: string, handler: () => void) => { remove: () => void };
}

export interface GMapIconSpec {
  url: string;
  scaledSize?: unknown;
  anchor?: unknown;
  labelOrigin?: unknown;
}

export interface GMapMarkerLabel {
  text: string;
  color: string;
  fontSize: string;
  fontWeight: string;
  className?: string;
}

export interface GoogleMapsNamespace {
  maps: {
    Map: new (
      el: HTMLElement,
      opts: {
        center: LatLngLiteral;
        zoom: number;
        styles?: GMapStyleRule[];
        disableDefaultUI?: boolean;
        zoomControl?: boolean;
        gestureHandling?: string;
        clickableIcons?: boolean;
      },
    ) => GMapInstance;
    Marker: new (opts: {
      position: LatLngLiteral;
      map: GMapInstance;
      title?: string;
      icon?: GMapIconSpec;
      label?: GMapMarkerLabel | null;
      zIndex?: number;
    }) => GMapMarkerInstance;
    Size: new (width: number, height: number) => unknown;
    Point: new (x: number, y: number) => unknown;
  };
}

declare global {
  interface Window {
    google?: GoogleMapsNamespace;
    gm_authFailure?: () => void;
  }
}

export type MapsLoadStatus = 'ready' | 'missing_key' | 'error';

export const JAIPUR_CENTER: LatLngLiteral = { lat: 26.900, lng: 75.792 };

// Minimalist forest-green & white Google Maps styling
export const JAIPUR_MAP_STYLES: GMapStyleRule[] = [
  { elementType: 'geometry', stylers: [{ color: '#F5F7F5' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6B756F' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#FFFFFF' }] },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#FFFFFF' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#E3E8E4' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#FFFFFF' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#D3DDD6' }],
  },
  {
    featureType: 'park',
    elementType: 'geometry',
    stylers: [{ color: '#DCE8E0' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#E3E8E4' }],
  },
  {
    featureType: 'poi',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'transit',
    stylers: [{ visibility: 'off' }],
  },
];

export function getGoogleMapsApiKey(): string {
  const raw = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  return typeof raw === 'string' ? raw.trim() : '';
}

let cachedPromise: Promise<MapsLoadStatus> | null = null;

export function loadGoogleMaps(onAuthFailure?: () => void): Promise<MapsLoadStatus> {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey || apiKey === 'your_restricted_browser_api_key_here') {
    return Promise.resolve('missing_key');
  }

  if (window.google?.maps?.Map) {
    return Promise.resolve('ready');
  }

  if (cachedPromise) {
    return cachedPromise;
  }

  cachedPromise = new Promise<MapsLoadStatus>((resolve) => {
    window.gm_authFailure = () => {
      onAuthFailure?.();
      resolve('error');
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-evplug-gmaps="true"]',
    );
    if (existingScript) {
      existingScript.addEventListener('load', () => {
        resolve(window.google?.maps?.Map ? 'ready' : 'error');
      });
      existingScript.addEventListener('error', () => resolve('error'));
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.dataset.evplugGmaps = 'true';

    script.onload = () => {
      resolve(window.google?.maps?.Map ? 'ready' : 'error');
    };
    script.onerror = () => {
      resolve('error');
    };

    document.head.appendChild(script);
  });

  return cachedPromise;
}

export function createStationPinSvgUrl(status: StationStatus, selected: boolean): string {
  const palette =
    status === 'available'
      ? { fill: '#EDF6F0', stroke: '#1F7A4D', symbol: 'M12 16l3 3 5-6' }
      : status === 'unverified'
        ? { fill: '#FBF5EA', stroke: '#B7791F', symbol: '' }
        : { fill: '#FCEEEA', stroke: '#B42318', symbol: 'M12 12l8 8M20 12l-8 8' };

  const outerRing = selected
    ? `<circle cx="18" cy="18" r="16.5" fill="none" stroke="#242B27" stroke-width="2"/>`
    : '';

  const innerGlyph =
    status === 'available'
      ? `<path d="M13.5 18.2l3 3 6-6.5" fill="none" stroke="${palette.stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
      : status === 'unverified'
        ? `<text x="18" y="22.5" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="${palette.stroke}">?</text>`
        : `<path d="M14 14l8 8M22 14l-8 8" fill="none" stroke="${palette.stroke}" stroke-width="2.2" stroke-linecap="round"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
    ${outerRing}
    <circle cx="18" cy="18" r="13" fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="2"/>
    ${innerGlyph}
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function createUserDotSvgUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
    <circle cx="14" cy="14" r="13" fill="#174D38" fill-opacity="0.16"/>
    <circle cx="14" cy="14" r="6" fill="#174D38" stroke="#FFFFFF" stroke-width="2"/>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
