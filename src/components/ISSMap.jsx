import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const issIcon = L.divIcon({
  html: `<div style="font-size:28px;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.5))">🛰️</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  className: '',
});

export default function ISSMap({ position, trajectory }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const polylineRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;
    mapInstance.current = L.map(mapRef.current, {
      center: [0, 0],
      zoom: 2,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
    }).addTo(mapInstance.current);

    markerRef.current = L.marker([0, 0], { icon: issIcon }).addTo(mapInstance.current);
    polylineRef.current = L.polyline([], {
      color: '#2d7ff9',
      weight: 3,
      opacity: 0.8,
      dashArray: '10, 10',
    }).addTo(mapInstance.current);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!position || !mapInstance.current) return;
    const { lat, lon } = position;
    markerRef.current.setLatLng([lat, lon]);
    markerRef.current.bindTooltip(
      `<b>ISS</b><br>Lat: ${lat.toFixed(4)}<br>Lon: ${lon.toFixed(4)}`,
      { permanent: false, direction: 'top' }
    );
    mapInstance.current.setView([lat, lon], mapInstance.current.getZoom(), { animate: true });
  }, [position]);

  useEffect(() => {
    if (!polylineRef.current || !trajectory.length) return;
    polylineRef.current.setLatLngs(trajectory);
  }, [trajectory]);

  return <div ref={mapRef} style={{ height: '100%', width: '100%' }} />;
}
