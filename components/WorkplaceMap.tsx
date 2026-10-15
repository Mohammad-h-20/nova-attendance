'use client';

import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

interface WorkplaceMapProps {
  latitude: number;
  longitude: number;
  radius: number;
  onLocationChange: (lat: number, lng: number) => void;
}

export default function WorkplaceMap({
  latitude,
  longitude,
  radius,
  onLocationChange
}: WorkplaceMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const circleRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    let L: any;
    import('leaflet').then((leaflet) => {
      L = leaflet.default || leaflet;

      // Fix leaflet icons path
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current).setView([latitude, longitude], 13);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        const customIcon = L.divIcon({
          className: 'custom-map-pin',
          html: `<div style="background-color: #7c3aed; width: 32px; height: 32px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;"><div style="width: 8px; height: 8px; background: white; border-radius: 50%;"></div></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        });

        const marker = L.marker([latitude, longitude], { icon: customIcon, draggable: true }).addTo(map);
        const circle = L.circle([latitude, longitude], {
          color: '#9333ea',
          fillColor: '#c084fc',
          fillOpacity: 0.25,
          radius: radius || 100,
        }).addTo(map);

        marker.on('dragend', (e: any) => {
          const pos = e.target.getLatLng();
          circle.setLatLng(pos);
          onLocationChange(pos.lat, pos.lng);
        });

        map.on('click', (e: any) => {
          const { lat, lng } = e.latlng;
          marker.setLatLng([lat, lng]);
          circle.setLatLng([lat, lng]);
          onLocationChange(lat, lng);
        });

        mapInstanceRef.current = map;
        markerRef.current = marker;
        circleRef.current = circle;
      } else {
        mapInstanceRef.current.setView([latitude, longitude], mapInstanceRef.current.getZoom());
        if (markerRef.current) markerRef.current.setLatLng([latitude, longitude]);
        if (circleRef.current) {
          circleRef.current.setLatLng([latitude, longitude]);
          circleRef.current.setRadius(radius || 100);
        }
      }
    });

    return () => {
      // Map cleanup if unmounted
    };
  }, [latitude, longitude, radius]);

  return (
    <div className="w-full h-80 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-inner">
      <div ref={mapContainerRef} className="w-full h-full" />
      <div className="absolute bottom-2 right-2 z-20 bg-surface/90 dark:bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-xl text-[11px] font-bold text-slate-700 dark:text-slate-300 shadow">
        برای انتخاب دقیق موقعیت روی نقشه کلیک کنید یا نشانگر را بکشید
      </div>
    </div>
  );
}
