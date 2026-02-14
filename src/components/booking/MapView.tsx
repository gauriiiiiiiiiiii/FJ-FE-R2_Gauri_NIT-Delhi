'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { Location } from '@/types';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapViewProps {
  pickup: Location | null;
  destination: Location | null;
  driverLocation?: Location | null;
  onPickupSelect?: (location: Location) => void;
  onDestinationSelect?: (location: Location) => void;
  selectMode?: 'pickup' | 'destination' | null;
  className?: string;
}

// Fix default icon issue
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const pickupIcon = L.divIcon({
  html: `<div style="background:#6d7c48;width:28px;height:28px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
    <div style="width:8px;height:8px;background:#fff;border-radius:50%;"></div>
  </div>`,
  className: '',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const destIcon = L.divIcon({
  html: `<div style="background:#dc2626;width:28px;height:28px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
    <div style="width:8px;height:8px;background:#fff;border-radius:50%;"></div>
  </div>`,
  className: '',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const driverIcon = L.divIcon({
  html: `<div style="background:#2563eb;width:32px;height:32px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:16px;">🚗</div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

export default function MapView({
  pickup,
  destination,
  driverLocation,
  onPickupSelect,
  onDestinationSelect,
  selectMode,
  className = '',
}: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const routeRef = useRef<L.Polyline | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [28.6139, 77.2090], // Delhi
      zoom: 13,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    mapRef.current = map;
    setIsReady(true);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Reverse geocode
  const reverseGeocode = useCallback(async (lat: number, lng: number): Promise<string> => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
      );
      const data = await res.json();
      return data.display_name?.split(',').slice(0, 3).join(',') || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch {
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  }, []);

  // Click handler
  useEffect(() => {
    if (!mapRef.current || !isReady) return;

    const handler = async (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      const address = await reverseGeocode(lat, lng);
      const loc: Location = { lat, lng, address };

      if (selectMode === 'pickup' && onPickupSelect) {
        onPickupSelect(loc);
      } else if (selectMode === 'destination' && onDestinationSelect) {
        onDestinationSelect(loc);
      }
    };

    mapRef.current.on('click', handler);
    return () => {
      mapRef.current?.off('click', handler);
    };
  }, [selectMode, onPickupSelect, onDestinationSelect, isReady, reverseGeocode]);

  // Update markers & route
  useEffect(() => {
    if (!mapRef.current || !isReady) return;

    // Clear old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    routeRef.current?.remove();

    const bounds: L.LatLngExpression[] = [];

    if (pickup) {
      const m = L.marker([pickup.lat, pickup.lng], { icon: pickupIcon })
        .addTo(mapRef.current)
        .bindPopup(`<b>Pickup</b><br/>${pickup.address}`);
      markersRef.current.push(m);
      bounds.push([pickup.lat, pickup.lng]);
    }

    if (destination) {
      const m = L.marker([destination.lat, destination.lng], { icon: destIcon })
        .addTo(mapRef.current)
        .bindPopup(`<b>Destination</b><br/>${destination.address}`);
      markersRef.current.push(m);
      bounds.push([destination.lat, destination.lng]);
    }

    if (driverLocation) {
      const m = L.marker([driverLocation.lat, driverLocation.lng], { icon: driverIcon })
        .addTo(mapRef.current)
        .bindPopup('Driver Location');
      markersRef.current.push(m);
      bounds.push([driverLocation.lat, driverLocation.lng]);
    }

    // Draw route between pickup & destination
    if (pickup && destination) {
      routeRef.current = L.polyline(
        [
          [pickup.lat, pickup.lng],
          [destination.lat, destination.lng],
        ],
        {
          color: '#6d7c48',
          weight: 4,
          opacity: 0.7,
          dashArray: '8, 8',
        }
      ).addTo(mapRef.current);
    }

    // Fit bounds
    if (bounds.length > 0) {
      mapRef.current.fitBounds(bounds as L.LatLngBoundsExpression, {
        padding: [60, 60],
        maxZoom: 15,
      });
    }
  }, [pickup, destination, driverLocation, isReady]);

  return (
    <div className={`relative ${className}`}>
      <div ref={containerRef} className="w-full h-full rounded-2xl" style={{ minHeight: 400 }} />
      {selectMode && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] px-4 py-2 rounded-full text-sm font-medium shadow-soft"
          style={{
            backgroundColor: selectMode === 'pickup' ? '#6d7c48' : '#dc2626',
            color: '#fff',
          }}
        >
          Click on map to set {selectMode === 'pickup' ? 'pickup' : 'destination'}
        </div>
      )}
    </div>
  );
}
