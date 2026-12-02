import React, { useEffect, useRef } from 'react';
import { Station } from '../state/types';
import {
  createStationPinSvgUrl,
  createUserDotSvgUrl,
  GMapInstance,
  GMapMarkerInstance,
  JAIPUR_CENTER,
  JAIPUR_MAP_STYLES,
} from '../services/mapsService';

interface GoogleMapCanvasProps {
  stations: Station[];
  selectedStationId: string | null;
  userLocation: { lat: number; lng: number };
  lang: 'en' | 'hi';
  recenterTrigger: number;
  onSelectStation: (stationId: string) => void;
}

export const GoogleMapCanvas: React.FC<GoogleMapCanvasProps> = ({
  stations,
  selectedStationId,
  userLocation,
  lang,
  recenterTrigger,
  onSelectStation,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<GMapInstance | null>(null);
  const stationMarkersRef = useRef<Map<string, GMapMarkerInstance>>(new Map());
  const userMarkerRef = useRef<GMapMarkerInstance | null>(null);
  const onSelectRef = useRef(onSelectStation);
  onSelectRef.current = onSelectStation;

  // Initialize Google Map once
  useEffect(() => {
    const gmaps = window.google?.maps;
    if (!containerRef.current || !gmaps?.Map) return;

    const map = new gmaps.Map(containerRef.current, {
      center: JAIPUR_CENTER,
      zoom: 12,
      styles: JAIPUR_MAP_STYLES,
      disableDefaultUI: true,
      zoomControl: false,
      gestureHandling: 'greedy',
      clickableIcons: false,
    });
    mapRef.current = map;

    const userMarker = new gmaps.Marker({
      position: { lat: userLocation.lat, lng: userLocation.lng },
      map,
      title: 'Your location',
      icon: {
        url: createUserDotSvgUrl(),
        scaledSize: new gmaps.Size(28, 28),
        anchor: new gmaps.Point(14, 14),
      },
      zIndex: 5,
    });
    userMarkerRef.current = userMarker;

    return () => {
      stationMarkersRef.current.forEach((m) => m.setMap(null));
      stationMarkersRef.current.clear();
      userMarker.setMap(null);
      userMarkerRef.current = null;
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync user location marker
  useEffect(() => {
    const gmaps = window.google?.maps;
    if (!gmaps || !userMarkerRef.current) return;
    userMarkerRef.current.setPosition({ lat: userLocation.lat, lng: userLocation.lng });
  }, [userLocation.lat, userLocation.lng]);

  // Recenter when requested (to userLocation or Jaipur centre)
  useEffect(() => {
    if (!mapRef.current || recenterTrigger === 0) return;
    mapRef.current.panTo({ lat: userLocation.lat, lng: userLocation.lng });
    mapRef.current.setZoom(13);
  }, [recenterTrigger, userLocation.lat, userLocation.lng]);

  // Sync custom station markers cleanly
  useEffect(() => {
    const gmaps = window.google?.maps;
    const map = mapRef.current;
    if (!gmaps || !map) return;

    const existing = stationMarkersRef.current;
    const nextIds = new Set(stations.map((s) => s.id));

    // Remove markers no longer in filtered list
    existing.forEach((marker, id) => {
      if (!nextIds.has(id)) {
        marker.setMap(null);
        existing.delete(id);
      }
    });

    stations.forEach((st) => {
      const isSelected = st.id === selectedStationId;
      const labelText = lang === 'hi' ? st.localityHi : st.locality;
      const iconSpec = {
        url: createStationPinSvgUrl(st.status, isSelected),
        scaledSize: new gmaps.Size(36, 36),
        anchor: new gmaps.Point(18, 18),
        labelOrigin: new gmaps.Point(18, -8),
      };
      const labelSpec = isSelected
        ? {
            text: labelText,
            color: '#242B27',
            fontSize: '11px',
            fontWeight: '600',
          }
        : null;

      let marker = existing.get(st.id);
      if (!marker) {
        marker = new gmaps.Marker({
          position: { lat: st.lat, lng: st.lng },
          map,
          title: lang === 'hi' ? st.nameHi : st.name,
          icon: iconSpec,
          label: labelSpec,
          zIndex: isSelected ? 20 : 10,
        });
        marker.addListener('click', () => {
          onSelectRef.current(st.id);
        });
        existing.set(st.id, marker);
      } else {
        marker.setIcon(iconSpec);
        marker.setLabel(labelSpec);
        marker.setZIndex(isSelected ? 20 : 10);
      }
    });

    if (selectedStationId) {
      const selected = stations.find((s) => s.id === selectedStationId);
      if (selected) {
        map.panTo({ lat: selected.lat, lng: selected.lng });
      }
    }
  }, [stations, selectedStationId, lang]);

  return <div ref={containerRef} className="w-full h-full" aria-label="Interactive Jaipur EV charging map" />;
};
