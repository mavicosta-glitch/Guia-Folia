"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Crosshair, Minus, Plus } from "lucide-react";
import type { Bloco, ItemSelecionadoMapa, LocalServico } from "@/types";

export interface MapaFoco {
  lat: number;
  lng: number;
  zoom: number;
  requestId: number;
}

const SALVADOR_CENTRO: [number, number] = [-12.9935, -38.5195];
const ZOOM_INICIAL = 13;

function getBottomSheetOffsetPx(): number {
  if (typeof window !== "undefined" && window.innerWidth >= 768) {
    return 0;
  }
  return 72;
}

function createLocalIcon(
  isPatrocinado: boolean,
  isSelected: boolean
): L.DivIcon {
  if (isPatrocinado) {
    const size = isSelected ? 44 : 40;
    const ring = isSelected
      ? "box-shadow: 0 0 0 4px rgba(234,179,8,0.45), 0 6px 14px rgba(15,23,42,0.35);"
      : "box-shadow: 0 4px 12px rgba(15,23,42,0.32);";

    return L.divIcon({
      className: "folia-marker-icon",
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      html: `
        <div style="
          width:${size}px;
          height:${size}px;
          border-radius:9999px;
          background:#EAB308;
          border:3px solid #FFFFFF;
          display:flex;
          align-items:center;
          justify-content:center;
          ${ring}
          transition:transform 0.15s ease;
        ">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#0F172A" stroke="#0F172A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
        </div>
      `,
    });
  }

  const size = isSelected ? 32 : 26;
  const ring = isSelected
    ? "box-shadow: 0 0 0 4px rgba(59,130,246,0.38), 0 4px 10px rgba(15,23,42,0.3);"
    : "box-shadow: 0 2px 8px rgba(15,23,42,0.28);";

  return L.divIcon({
    className: "folia-marker-icon",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `
      <div style="
        width:${size}px;
        height:${size}px;
        border-radius:9999px;
        background:${isSelected ? "#2563EB" : "#475569"};
        border:2.5px solid #FFFFFF;
        display:flex;
        align-items:center;
        justify-content:center;
        ${ring}
      ">
        <div style="width:7px;height:7px;border-radius:9999px;background:#FFFFFF;"></div>
      </div>
    `,
  });
}

function createBlocoIcon(): L.DivIcon {
  return L.divIcon({
    className: "folia-marker-icon",
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `
      <div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;">
        <span class="folia-pulse-ring" style="
          position:absolute;
          inset:2px;
          border-radius:9999px;
          background:rgba(255,90,31,0.45);
        "></span>
        <div style="
          position:relative;
          width:40px;
          height:40px;
          border-radius:9999px;
          background:#FF5A1F;
          border:3px solid #FFFFFF;
          box-shadow:0 6px 16px rgba(255,90,31,0.45);
          display:flex;
          align-items:center;
          justify-content:center;
        ">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 18V5l12-2v13"></path>
            <circle cx="6" cy="18" r="3"></circle>
            <circle cx="18" cy="16" r="3"></circle>
          </svg>
        </div>
      </div>
    `,
  });
}

function MapController({
  foco,
  itemSelecionado,
}: {
  foco: MapaFoco | null;
  itemSelecionado: ItemSelecionadoMapa | null;
}) {
  const map = useMap();
  const lastFocoIdRef = useRef<number | null>(null);
  const lastItemKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const container = map.getContainer();
    if (!container) return;

    const timer = window.setTimeout(() => {
      if (map.getContainer()) {
        map.invalidateSize();
      }
    }, 80);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (map.getContainer()) {
              map.invalidateSize();
            }
          })
        : null;

    observer?.observe(container);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [map]);

  useEffect(() => {
    if (!map.getContainer()) return;

    const offsetPx = getBottomSheetOffsetPx();
    const currentItemKey = itemSelecionado
      ? `${itemSelecionado.kind}:${itemSelecionado.item.id}`
      : null;

    // 1) Foco explícito vindo de "Ver no mapa" (Programação ou Serviços)
    if (foco && foco.requestId !== lastFocoIdRef.current) {
      const isInitialApply = lastFocoIdRef.current === null;
      lastFocoIdRef.current = foco.requestId;
      lastItemKeyRef.current = currentItemKey;

      const targetPoint = map.project([foco.lat, foco.lng], foco.zoom);
      const adjustedCenter = map.unproject(
        targetPoint.add([0, offsetPx]),
        foco.zoom
      );

      if (isInitialApply) {
        map.setView(adjustedCenter, foco.zoom, { animate: false });
      } else {
        map.flyTo(adjustedCenter, foco.zoom, {
          duration: 0.6,
          easeLinearity: 0.25,
        });
      }
      return;
    }

    // 2) Seleção direta de um pino no mapa
    if (itemSelecionado && currentItemKey !== lastItemKeyRef.current) {
      lastItemKeyRef.current = currentItemKey;
      const { lat, lng } = itemSelecionado.item;
      const currentZoom = map.getZoom();
      const targetPoint = map.project([lat, lng], currentZoom);
      const adjustedCenter = map.unproject(
        targetPoint.add([0, offsetPx]),
        currentZoom
      );
      map.panTo(adjustedCenter, { animate: true, duration: 0.35 });
      return;
    }

    if (!itemSelecionado) {
      lastItemKeyRef.current = null;
    }
  }, [map, foco, itemSelecionado]);

  return null;
}

function MapClickHandler({ onClear }: { onClear: () => void }) {
  useMapEvents({
    click: () => {
      onClear();
    },
  });
  return null;
}

function CustomMapControls() {
  const map = useMap();
  const controlsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = controlsRef.current;
    if (!node) return;
    L.DomEvent.disableClickPropagation(node);
    L.DomEvent.disableScrollPropagation(node);
  }, []);

  return (
    <div className="leaflet-top leaflet-right !top-[66px] !right-3 md:!top-[76px] md:!right-4 pointer-events-none">
      <div
        ref={controlsRef}
        className="leaflet-control pointer-events-auto flex flex-col gap-1.5 !m-0"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            map.zoomIn();
          }}
          aria-label="Aproximar mapa"
          className="h-10 w-10 rounded-xl bg-white/95 border border-slate-300 shadow-md flex items-center justify-center text-slate-900 hover:bg-slate-50 active:scale-95 transition cursor-pointer"
        >
          <Plus className="h-5 w-5 stroke-[2.4]" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            map.zoomOut();
          }}
          aria-label="Afastar mapa"
          className="h-10 w-10 rounded-xl bg-white/95 border border-slate-300 shadow-md flex items-center justify-center text-slate-900 hover:bg-slate-50 active:scale-95 transition cursor-pointer"
        >
          <Minus className="h-5 w-5 stroke-[2.4]" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            map.flyTo(SALVADOR_CENTRO, ZOOM_INICIAL, { duration: 0.5 });
          }}
          aria-label="Centralizar em Salvador"
          title="Ver todos os circuitos"
          className="h-10 w-10 rounded-xl bg-white/95 border border-slate-300 shadow-md flex items-center justify-center text-[#FF5A1F] hover:bg-slate-50 active:scale-95 transition cursor-pointer"
        >
          <Crosshair className="h-5 w-5 stroke-[2.3]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface LeafletMapViewProps {
  locais: LocalServico[];
  blocoFocado: Bloco | null;
  itemSelecionado: ItemSelecionadoMapa | null;
  foco: MapaFoco | null;
  onSelectLocal: (local: LocalServico) => void;
  onSelectBloco: (bloco: Bloco) => void;
  onClearSelection: () => void;
}

export default function LeafletMapView({
  locais,
  blocoFocado,
  itemSelecionado,
  foco,
  onSelectLocal,
  onSelectBloco,
  onClearSelection,
}: LeafletMapViewProps) {
  const icons = useMemo(
    () => ({
      freeDefault: createLocalIcon(false, false),
      freeSelected: createLocalIcon(false, true),
      sponsoredDefault: createLocalIcon(true, false),
      sponsoredSelected: createLocalIcon(true, true),
      bloco: createBlocoIcon(),
    }),
    []
  );

  const initialCenter: [number, number] = foco
    ? [foco.lat, foco.lng]
    : SALVADOR_CENTRO;
  const initialZoom = foco ? foco.zoom : ZOOM_INICIAL;

  return (
    <MapContainer
      center={initialCenter}
      zoom={initialZoom}
      zoomControl={false}
      scrollWheelZoom={true}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />

      <MapController foco={foco} itemSelecionado={itemSelecionado} />
      <MapClickHandler onClear={onClearSelection} />
      <CustomMapControls />

      {locais.map((local) => {
        const isSelected =
          itemSelecionado?.kind === "local" &&
          itemSelecionado.item.id === local.id;

        const markerIcon = local.isPatrocinado
          ? isSelected
            ? icons.sponsoredSelected
            : icons.sponsoredDefault
          : isSelected
            ? icons.freeSelected
            : icons.freeDefault;

        return (
          <Marker
            key={local.id}
            position={[local.lat, local.lng]}
            icon={markerIcon}
            zIndexOffset={
              isSelected ? 800 : local.isPatrocinado ? 500 : 100
            }
            eventHandlers={{
              click: () => onSelectLocal(local),
            }}
          />
        );
      })}

      {blocoFocado && (
        <Marker
          key={`bloco-${blocoFocado.id}`}
          position={[blocoFocado.lat, blocoFocado.lng]}
          icon={icons.bloco}
          zIndexOffset={950}
          eventHandlers={{
            click: () => onSelectBloco(blocoFocado),
          }}
        />
      )}
    </MapContainer>
  );
}
