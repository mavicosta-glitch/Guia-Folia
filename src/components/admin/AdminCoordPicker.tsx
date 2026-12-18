"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";

const AdminCoordPickerMap = dynamic(() => import("./AdminCoordPickerMap"), {
  ssr: false,
  loading: () => (
    <div className="h-52 w-full rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
      Carregando mapa seletor...
    </div>
  ),
});

const PONTOS_RAPIDOS = [
  { label: "Farol da Barra", lat: -13.0103, lng: -38.5329 },
  { label: "Morro do Cristo", lat: -13.0087, lng: -38.5205 },
  { label: "Ondina", lat: -13.0102, lng: -38.511 },
  { label: "Campo Grande", lat: -12.9896, lng: -38.5211 },
  { label: "Praça Castro Alves", lat: -12.9772, lng: -38.5146 },
  { label: "Pelourinho", lat: -12.9715, lng: -38.5083 },
];

interface AdminCoordPickerProps {
  lat: string;
  lng: string;
  onChangeLat: (value: string) => void;
  onChangeLng: (value: string) => void;
}

export function AdminCoordPicker({
  lat,
  lng,
  onChangeLat,
  onChangeLng,
}: AdminCoordPickerProps) {
  const numLat = Number(lat.replace(",", "."));
  const numLng = Number(lng.replace(",", "."));

  // Permite colar "lat, lng" diretamente do Google Maps no campo Latitude
  const handleLatInput = (raw: string) => {
    if (raw.includes(",")) {
      const parts = raw.split(",").map((p) => p.trim());
      if (parts.length >= 2 && !Number.isNaN(Number(parts[0])) && !Number.isNaN(Number(parts[1]))) {
        onChangeLat(parts[0]);
        onChangeLng(parts[1]);
        return;
      }
    }
    onChangeLat(raw);
  };

  return (
    <div className="space-y-2.5 rounded-xl bg-slate-50 border border-slate-200 p-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-[#FF5A1F]" aria-hidden="true" />
          Localização no Mapa (clique no mapa ou cole do Google Maps)
        </span>
      </div>

      {/* Atalhos rápidos dos circuitos de Salvador */}
      <div className="flex flex-wrap gap-1.5">
        {PONTOS_RAPIDOS.map((ponto) => (
          <button
            key={ponto.label}
            type="button"
            onClick={() => {
              onChangeLat(String(ponto.lat));
              onChangeLng(String(ponto.lng));
            }}
            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 hover:border-[#FF5A1F] hover:text-[#D9410C] transition cursor-pointer"
          >
            {ponto.label}
          </button>
        ))}
      </div>

      {/* Mapa clicável */}
      <div className="overflow-hidden rounded-xl border border-slate-300">
        <AdminCoordPickerMap
          lat={Number.isFinite(numLat) ? numLat : -13.0096}
          lng={Number.isFinite(numLng) ? numLng : -38.5268}
          onChange={(nextLat, nextLng) => {
            onChangeLat(String(nextLat));
            onChangeLng(String(nextLng));
          }}
        />
      </div>

      {/* Campos numéricos manuais */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Latitude *
          </label>
          <input
            type="text"
            required
            value={lat}
            onChange={(e) => handleLatInput(e.target.value)}
            placeholder="-13.0103"
            className="w-full h-10 rounded-lg bg-white border border-slate-300 px-3 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Longitude *
          </label>
          <input
            type="text"
            required
            value={lng}
            onChange={(e) => onChangeLng(e.target.value)}
            placeholder="-38.5329"
            className="w-full h-10 rounded-lg bg-white border border-slate-300 px-3 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
          />
        </div>
      </div>
    </div>
  );
}
