'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';

export interface MapPoint {
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/**
 * Дүкөндөрдүн картасы.
 * NEXT_PUBLIC_2GIS_KEY коюлса — 2GIS'тин карта фону (platform.2gis.ru'дан акысыз ачкыч).
 * Коюлбаса — OpenStreetMap фону (ачкычсыз, акысыз).
 */
export default function Map2GIS({ points, className = 'h-[380px]' }: { points: MapPoint[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(points);

  useEffect(() => {
    if (!ref.current || points.length === 0) return;
    let map: import('leaflet').Map | null = null;
    let cancelled = false;

    import('leaflet').then((L) => {
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false }).setView([points[0].lat, points[0].lng], 15);

      const twoGisKey = process.env.NEXT_PUBLIC_2GIS_KEY;
      if (twoGisKey) {
        L.tileLayer(`https://tile{s}.maps.2gis.com/tiles?x={x}&y={y}&z={z}&v=1&key=${twoGisKey}`, {
          subdomains: '0123',
          maxZoom: 19,
          attribution: '&copy; <a href="https://2gis.kg">2GIS</a>',
        }).addTo(map);
      } else {
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);
      }

      const icon = L.divIcon({
        className: '',
        html: '<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;background:#2563eb;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 4px 12px rgba(15,23,42,.35)"></div>',
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -28],
      });

      const markers = points.map((p) =>
        L.marker([p.lat, p.lng], { icon })
          .addTo(map!)
          .bindPopup(`<b>${escapeHtml(p.title)}</b>${p.subtitle ? `<br>${escapeHtml(p.subtitle)}` : ''}`),
      );
      if (markers.length > 1) map.fitBounds(L.featureGroup(markers).getBounds(), { padding: [40, 40] });
      else markers[0]?.openPopup();
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (points.length === 0) return null;

  return <div ref={ref} className={`relative z-0 w-full overflow-hidden rounded-xl2 border border-line bg-soft ${className}`} />;
}
