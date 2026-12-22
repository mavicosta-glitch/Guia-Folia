"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Star,
} from "lucide-react";
import type {
  Bloco,
  CategoriaLocalItem,
  FiltroCategoriaMapa,
  ItemSelecionadoMapa,
  LocalServico,
} from "@/types";
import {
  SALVADOR_CENTRO,
  ZOOM_INICIAL,
  calculateDistanceMeters,
  formatDistance,
  type UserCoords,
} from "@/lib/geo";
import type { MapaFoco } from "./LeafletMapView";
import { MapBottomSheet } from "./MapBottomSheet";

const LeafletMapView = dynamic(() => import("./LeafletMapView"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-slate-100 flex flex-col items-center justify-center gap-2 p-6 text-center">
      <div className="h-10 w-10 rounded-full border-4 border-slate-300 border-t-[#FF5A1F] animate-spin" />
      <p className="text-sm font-extrabold text-slate-800">
        Carregando mapa Mapbox...
      </p>
      <p className="text-xs font-medium text-slate-600">
        Localizando você e as empresas ao redor
      </p>
    </div>
  ),
});

function matchCategoria(
  local: LocalServico,
  filtro: FiltroCategoriaMapa
): boolean {
  if (filtro === "Todos") return true;
  return local.categoria === filtro;
}

type GeoStatus = "idle" | "locating" | "ready" | "denied" | "unavailable";

interface MapaTabProps {
  locais: LocalServico[];
  categorias: CategoriaLocalItem[];
  categoriaSelecionada: FiltroCategoriaMapa;
  blocoFocado: Bloco | null;
  itemSelecionado: ItemSelecionadoMapa | null;
  foco: MapaFoco | null;
  onChangeCategoria: (categoria: FiltroCategoriaMapa) => void;
  onSelectLocal: (local: LocalServico) => void;
  onSelectBloco: (bloco: Bloco) => void;
  onClearSelection: () => void;
}

export function MapaTab({
  locais,
  categorias,
  categoriaSelecionada,
  blocoFocado,
  itemSelecionado,
  foco,
  onChangeCategoria,
  onSelectLocal,
  onSelectBloco,
  onClearSelection,
}: MapaTabProps) {
  const [userLocation, setUserLocation] = useState<UserCoords | null>(null);
  const [geoStatus, setGeoStatus] = useState<GeoStatus>("idle");
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [nearbyExpanded, setNearbyExpanded] = useState(true);

  // Foco interno do mapa (para centralizar no usuário ou em um card da bandeja "Perto de você")
  const [localFoco, setLocalFoco] = useState<MapaFoco | null>(null);
  const localFocoIdRef = useRef(10_000);
  const autoCenteredUserRef = useRef(false);
  const initialExternalFocoRef = useRef(foco);

  // Combina foco externo ("Ver no mapa") com foco interno (GPS / bandeja) usando o mais recente
  const [focoAtivo, setFocoAtivo] = useState<MapaFoco | null>(foco);

  useEffect(() => {
    if (foco) {
      setFocoAtivo(foco);
    }
  }, [foco]);

  useEffect(() => {
    if (localFoco) {
      setFocoAtivo(localFoco);
    }
  }, [localFoco]);

  const moveCameraTo = useCallback((lat: number, lng: number, zoom: number) => {
    localFocoIdRef.current += 1;
    setLocalFoco({
      lat,
      lng,
      zoom,
      requestId: localFocoIdRef.current,
    });
  }, []);

  const requestUserLocation = useCallback(
    (centerImmediately: boolean) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        setGeoStatus("unavailable");
        setGeoMessage("Seu navegador não suporta geolocalização.");
        return;
      }

      setGeoStatus("locating");
      setGeoMessage(null);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: UserCoords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          };
          setUserLocation(coords);
          setGeoStatus("ready");

          if (centerImmediately) {
            autoCenteredUserRef.current = true;
            moveCameraTo(coords.lat, coords.lng, 15);
          } else if (
            !autoCenteredUserRef.current &&
            !initialExternalFocoRef.current
          ) {
            autoCenteredUserRef.current = true;
            moveCameraTo(coords.lat, coords.lng, 15);
          }
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setGeoStatus("denied");
            setGeoMessage(
              "Permita a localização no navegador para ver sua posição e empresas próximas."
            );
          } else {
            setGeoStatus("unavailable");
            setGeoMessage(
              "Não foi possível obter seu GPS agora. Tente novamente."
            );
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 12_000,
          maximumAge: 15_000,
        }
      );
    },
    [moveCameraTo]
  );

  // Ao abrir a aba Mapa, solicita GPS automaticamente e acompanha o deslocamento
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoStatus("unavailable");
      return;
    }

    requestUserLocation(false);

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const coords: UserCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        setUserLocation(coords);
        setGeoStatus("ready");
      },
      () => {
        // Erros já tratados no getCurrentPosition
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10_000,
        timeout: 20_000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [requestUserLocation]);

  const handleLocateButtonClick = useCallback(() => {
    if (userLocation) {
      moveCameraTo(userLocation.lat, userLocation.lng, 16);
    } else {
      requestUserLocation(true);
    }
  }, [userLocation, moveCameraTo, requestUserLocation]);

  const categoriasMapa = useMemo(() => {
    const lista: string[] = ["Todos"];
    for (const cat of categorias) {
      if (cat.ativo && !lista.includes(cat.nome)) {
        lista.push(cat.nome);
      }
    }
    return lista;
  }, [categorias]);

  const locaisFiltrados = useMemo(
    () => locais.filter((local) => matchCategoria(local, categoriaSelecionada)),
    [locais, categoriaSelecionada]
  );

  const locaisOrdenadosProximidade = useMemo(() => {
    if (!userLocation) {
      return locaisFiltrados.map((local) => ({
        local,
        distanciaM: null as number | null,
      }));
    }

    return locaisFiltrados
      .map((local) => ({
        local,
        distanciaM: calculateDistanceMeters(
          userLocation.lat,
          userLocation.lng,
          local.lat,
          local.lng
        ),
      }))
      .sort((a, b) => (a.distanciaM ?? 0) - (b.distanciaM ?? 0));
  }, [locaisFiltrados, userLocation]);

  const maisProximoM = locaisOrdenadosProximidade[0]?.distanciaM ?? null;
  const usuarioLongeDeSalvador =
    maisProximoM !== null && maisProximoM > 15_000;

  const handleSelectFromNearby = useCallback(
    (local: LocalServico) => {
      onSelectLocal(local);
      moveCameraTo(local.lat, local.lng, 16);
    },
    [onSelectLocal, moveCameraTo]
  );

  return (
    <div className="flex-1 relative overflow-hidden bg-slate-200">
      {/* Barra de filtros flutuante por categoria no topo do mapa */}
      <div className="absolute top-3 inset-x-3 md:top-4 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:max-w-[calc(100%-32px)] z-[1000] pointer-events-none">
        <div
          role="group"
          aria-label="Filtrar serviços no mapa por categoria"
          className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 px-1 md:py-1.5 md:px-1.5 rounded-2xl bg-white/95 backdrop-blur-xs border border-slate-200 shadow-md"
        >
          {categoriasMapa.map((categoria) => {
            const ativo = categoriaSelecionada === categoria;
            return (
              <button
                key={categoria}
                type="button"
                onClick={() => onChangeCategoria(categoria)}
                aria-pressed={ativo}
                className={`shrink-0 h-9 px-3.5 md:px-4 rounded-xl text-xs md:text-sm transition-colors cursor-pointer ${
                  ativo
                    ? "bg-[#FF5A1F] text-white font-extrabold shadow-xs"
                    : "bg-transparent text-slate-800 font-bold hover:bg-slate-100"
                }`}
              >
                {categoria}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bandeja inferior "Empresas ao seu redor" quando o Bottom Sheet de detalhes está fechado */}
      {!itemSelecionado && (
        <div className="absolute bottom-3 inset-x-2.5 md:bottom-5 md:left-5 md:right-5 md:max-w-5xl z-[1000] pointer-events-none">
          <div className="pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-xs border border-slate-200 shadow-xl overflow-hidden">
            {/* Cabeçalho da bandeja */}
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-b border-slate-100">
              <div className="flex items-center gap-2 min-w-0">
                {geoStatus === "locating" ? (
                  <>
                    <Loader2 className="h-4 w-4 text-blue-600 animate-spin shrink-0" />
                    <span className="text-xs font-extrabold text-slate-900 truncate">
                      Localizando você e empresas ao redor...
                    </span>
                  </>
                ) : userLocation ? (
                  <>
                    <span className="relative flex h-3 w-3 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600 border border-white" />
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-950 truncate">
                      Empresas ao seu redor ({locaisOrdenadosProximidade.length})
                    </span>
                  </>
                ) : (
                  <>
                    <MapPin className="h-4 w-4 text-[#FF5A1F] shrink-0" />
                    <span className="text-xs sm:text-sm font-extrabold text-slate-950 truncate">
                      Empresas no mapa ({locaisOrdenadosProximidade.length})
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {usuarioLongeDeSalvador && (
                  <button
                    type="button"
                    onClick={() =>
                      moveCameraTo(
                        SALVADOR_CENTRO[0],
                        SALVADOR_CENTRO[1],
                        ZOOM_INICIAL
                      )
                    }
                    className="h-7 px-2.5 rounded-lg bg-orange-50 hover:bg-orange-100 border border-[#FF5A1F]/40 text-[#D9410C] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Ir p/ Salvador
                  </button>
                )}

                {!userLocation && geoStatus !== "locating" && (
                  <button
                    type="button"
                    onClick={() => requestUserLocation(true)}
                    className="h-7 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition"
                  >
                    <LocateFixed className="h-3.5 w-3.5" />
                    Minha localização
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setNearbyExpanded((prev) => !prev)}
                  aria-label={
                    nearbyExpanded
                      ? "Recolher empresas ao redor"
                      : "Expandir empresas ao redor"
                  }
                  className="h-7 w-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                >
                  {nearbyExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronUp className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {geoMessage && (
              <div className="px-3.5 py-1.5 bg-amber-50 border-b border-amber-200 text-[11px] font-bold text-amber-950">
                {geoMessage}
              </div>
            )}

            {/* Carrossel horizontal de empresas mais próximas */}
            {nearbyExpanded && (
              <div className="p-2.5 flex items-stretch gap-2 overflow-x-auto no-scrollbar">
                {locaisOrdenadosProximidade.length === 0 ? (
                  <p className="text-xs font-semibold text-slate-600 px-2 py-2">
                    Nenhuma empresa encontrada nessa categoria.
                  </p>
                ) : (
                  locaisOrdenadosProximidade
                    .slice(0, 10)
                    .map(({ local, distanciaM }) => (
                      <button
                        key={local.id}
                        type="button"
                        onClick={() => handleSelectFromNearby(local)}
                        className={`shrink-0 w-[210px] sm:w-[235px] text-left rounded-xl p-2.5 border-2 transition cursor-pointer active:scale-[0.99] ${
                          local.isPatrocinado
                            ? "bg-amber-50/70 border-[#EAB308] hover:bg-amber-50"
                            : "bg-white border-slate-200 hover:border-slate-400"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 mb-1">
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-700 truncate">
                            {local.isPatrocinado && (
                              <Star className="h-3 w-3 fill-[#CA8A04] text-[#CA8A04] shrink-0" />
                            )}
                            <span className="truncate">{local.categoria}</span>
                          </span>

                          {distanciaM !== null && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 rounded-md bg-blue-100 text-blue-900 px-1.5 py-0.5 text-[10px] font-black tabular-nums">
                              <Navigation className="h-2.5 w-2.5" />
                              {formatDistance(distanciaM)}
                            </span>
                          )}
                        </div>

                        <p className="text-xs sm:text-sm font-extrabold text-slate-950 truncate">
                          {local.nome}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-600 truncate mt-0.5">
                          {local.bairro} • {local.horario}
                        </p>
                      </button>
                    ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mapa Mapbox (via proxy server-side) */}
      <LeafletMapView
        locais={locaisFiltrados}
        blocoFocado={blocoFocado}
        itemSelecionado={itemSelecionado}
        foco={focoAtivo}
        userLocation={userLocation}
        isLocatingUser={geoStatus === "locating"}
        onLocateUser={handleLocateButtonClick}
        onSelectLocal={onSelectLocal}
        onSelectBloco={onSelectBloco}
        onClearSelection={onClearSelection}
      />

      {/* Card deslizante inferior (Bottom Sheet) */}
      <MapBottomSheet
        itemSelecionado={itemSelecionado}
        userLocation={userLocation}
        onClose={onClearSelection}
      />
    </div>
  );
}
