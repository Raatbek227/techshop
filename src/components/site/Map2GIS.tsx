'use client';

import { useEffect, useRef } from 'react';

export interface MapPoint {
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
}

declare global {
  interface Window {
    DG?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  }
}

let loader: Promise<void> | null = null;

function load2GIS() {
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    if (window.DG) return resolve();
    const script = document.createElement('script');
    script.src = 'https://maps.api.2gis.ru/2.0/loader.js?pkg=full';
    script.async = true;
    script.onload = () => window.DG.then(() => resolve());
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return loader;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export default function Map2GIS({ points, className = 'h-[380px]' }: { points: MapPoint[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || points.length === 0) return;
    let map: any; // eslint-disable-line @typescript-eslint/no-explicit-any
    let cancelled = false;

    load2GIS()
      .then(() => {
        if (cancelled || !ref.current) return;
        const DG = window.DG;
        map = DG.map(ref.current, { center: [points[0].lat, points[0].lng], zoom: 15, fullscreenControl: false });
        const markers = points.map((p) =>
          DG.marker([p.lat, p.lng])
            .addTo(map)
            .bindPopup(`<b>${escapeHtml(p.title)}</b>${p.subtitle ? `<br>${escapeHtml(p.subtitle)}` : ''}`),
        );
        if (markers.length > 1) map.fitBounds(DG.featureGroup(markers).getBounds(), { padding: [40, 40] });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (map) map.remove();
    };
  }, [points]);

  if (points.length === 0) return null;

  return <div ref={ref} className={`w-full overflow-hidden rounded-xl2 border border-line bg-soft ${className}`} />;
}
