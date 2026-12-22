"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

interface AdminCoordPickerMapProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

function ClickSelector({
  onChange,
}: {
  onChange: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      const nextLat = Number(e.latlng.lat.toFixed(6));
      const nextLng = Number(e.latlng.lng.toFixed(6));
      onChange(nextLat, nextLng);
    },
  });
  return null;
}

function SyncCenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (map.getContainer()) {
        map.invalidateSize();
      }
    }, 100);
    return () => window.clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    if (map.getContainer()) {
      map.panTo([lat, lng], { animate: true, duration: 0.35 });
    }
  }, [map, lat, lng]);

  return null;
}

export default function AdminCoordPickerMap({
  lat,
  lng,
  onChange,
}: AdminCoordPickerMapProps) {
  const pinIcon = useMemo(
    () =>
      L.divIcon({
        className: "folia-marker-icon",
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        html: `
          <div style="
            width:34px;
            height:34px;
            border-radius:9999px;
            background:#FF5A1F;
            border:3px solid #FFFFFF;
            box-shadow:0 4px 12px rgba(15,23,42,0.35);
            display:flex;
            align-items:center;
            justify-content:center;
          ">
            <div style="width:10px;height:10px;border-radius:9999px;background:#FFFFFF;"></div>
          </div>
        `,
      }),
    []
  );

  const validLat = Number.isFinite(lat) ? lat : -13.0096;
  const validLng = Number.isFinite(lng) ? lng : -38.5268;

  return (
    <MapContainer
      center={[validLat, validLng]}
      zoom={15}
      scrollWheelZoom={true}
      className="h-52 w-full rounded-xl z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="/api/mapbox/tiles/{z}/{x}/{y}"
        tileSize={512}
        zoomOffset={-1}
        minZoom={1}
        maxZoom={20}
      />
      <SyncCenter lat={validLat} lng={validLng} />
      <ClickSelector onChange={onChange} />
      <Marker position={[validLat, validLng]} icon={pinIcon} />
    </MapContainer>
  );
}
