import React, { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Polyline, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

function Recenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] != null && center[1] != null) {
      map.setView(center, zoom ?? map.getZoom(), { animate: true });
    }
  }, [center, zoom, map]);
  return null;
}

export default function LiveTrackingMap({
  driverLat, driverLng,
  storeLat, storeLng,
  customerLat, customerLng,
  height = 280,
  follow = false,
}) {
  const driver = (driverLat != null && driverLng != null) ? [driverLat, driverLng] : null;
  const store = (storeLat != null && storeLng != null) ? [storeLat, storeLng] : null;
  const customer = (customerLat != null && customerLng != null) ? [customerLat, customerLng] : null;

  const initial = driver || customer || store || [25.2048, 55.2708]; // Dubai fallback
  const route = [store, driver, customer].filter(Boolean);

  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden border border-border/50">
      <MapContainer center={initial} zoom={13} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />

        {follow && driver && <Recenter center={driver} zoom={14} />}

        {route.length >= 2 && (
          <Polyline positions={route} pathOptions={{ color: '#f97316', weight: 3, opacity: 0.7, dashArray: '6,8' }} />
        )}

        {store && (
          <CircleMarker center={store} radius={10} pathOptions={{ color: '#1d4ed8', fillColor: '#3b82f6', fillOpacity: 0.85 }}>
            <Tooltip>Store (pickup)</Tooltip>
          </CircleMarker>
        )}
        {customer && (
          <CircleMarker center={customer} radius={11} pathOptions={{ color: '#16a34a', fillColor: '#22c55e', fillOpacity: 0.9 }}>
            <Tooltip>Customer (dropoff)</Tooltip>
          </CircleMarker>
        )}
        {driver && (
          <CircleMarker center={driver} radius={9} pathOptions={{ color: '#c2410c', fillColor: '#f97316', fillOpacity: 1 }}>
            <Tooltip>Driver location</Tooltip>
          </CircleMarker>
        )}
      </MapContainer>
    </div>
  );
}