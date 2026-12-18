"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { MapPin, Star } from "lucide-react";
import type {
  Bloco,
  CategoriaLocalItem,
  FiltroCategoriaMapa,
  ItemSelecionadoMapa,
  LocalServico,
} from "@/types";
import type { MapaFoco } from "./LeafletMapView";
import { MapBottomSheet } from "./MapBottomSheet";

const LeafletMapView = dynamic(() => import("./LeafletMapView"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-slate-100 flex flex-col items-center justify-center gap-2 p-6 text-center">
      <div className="h-10 w-10 rounded-full border-4 border-slate-300 border-t-[#FF5A1F] animate-spin" />
      <p className="text-sm font-extrabold text-slate-800">
        Carregando mapa de Salvador...
      </p>
      <p className="text-xs font-medium text-slate-600">
        Otimizado para conexões móveis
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

      {/* Legenda discreta no canto inferior esquerdo quando o Bottom Sheet está fechado */}
      {!itemSelecionado && (
        <div className="absolute bottom-6 left-3 md:left-5 z-[1000] pointer-events-none">
          <div className="inline-flex items-center gap-3 rounded-xl bg-white/95 border border-slate-200 px-3 py-1.5 shadow-md text-[11px] font-bold text-slate-800">
            <span className="inline-flex items-center gap-1">
              <span className="h-3.5 w-3.5 rounded-full bg-[#EAB308] border border-white shadow-xs inline-flex items-center justify-center">
                <Star className="h-2 w-2 fill-slate-950 text-slate-950" />
              </span>
              Destaque
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded-full bg-slate-600 border border-white shadow-xs inline-block" />
              Serviço ({locaisFiltrados.length})
            </span>
            {blocoFocado && (
              <span className="inline-flex items-center gap-1 text-[#D9410C]">
                <MapPin className="h-3 w-3" />
                Bloco
              </span>
            )}
          </div>
        </div>
      )}

      {/* Mapa Leaflet */}
      <LeafletMapView
        locais={locaisFiltrados}
        blocoFocado={blocoFocado}
        itemSelecionado={itemSelecionado}
        foco={foco}
        onSelectLocal={onSelectLocal}
        onSelectBloco={onSelectBloco}
        onClearSelection={onClearSelection}
      />

      {/* Card deslizante inferior (Bottom Sheet) */}
      <MapBottomSheet
        itemSelecionado={itemSelecionado}
        onClose={onClearSelection}
      />
    </div>
  );
}
