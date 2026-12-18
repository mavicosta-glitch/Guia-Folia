"use client";

import { useCallback, useRef, useState } from "react";
import type {
  AbaAtiva,
  Bloco,
  Circuito,
  DiaCarnaval,
  FiltroCategoriaMapa,
  ItemSelecionadoMapa,
  LocalServico,
} from "@/types";
import type { MapaFoco } from "./LeafletMapView";
import { DesktopHeader } from "./DesktopHeader";
import { BottomNav } from "./BottomNav";
import { ProgramacaoTab } from "./ProgramacaoTab";
import { MapaTab } from "./MapaTab";
import { ServicosTab } from "./ServicosTab";

interface GuiaFoliaAppProps {
  blocos: Bloco[];
  locais: LocalServico[];
}

export function GuiaFoliaApp({ blocos, locais }: GuiaFoliaAppProps) {
  const [abaAtiva, setAbaAtiva] = useState<AbaAtiva>("programacao");

  // Estados persistidos da aba Programação
  const [busca, setBusca] = useState("");
  const [diaSelecionado, setDiaSelecionado] = useState<"Todos" | DiaCarnaval>(
    "Todos"
  );
  const [circuitoSelecionado, setCircuitoSelecionado] = useState<
    "Todos" | Circuito
  >("Todos");

  // Estados da aba Mapa
  const [categoriaMapa, setCategoriaMapa] =
    useState<FiltroCategoriaMapa>("Todos");
  const [blocoFocado, setBlocoFocado] = useState<Bloco | null>(null);
  const [itemSelecionadoMapa, setItemSelecionadoMapa] =
    useState<ItemSelecionadoMapa | null>(null);
  const [focoMapa, setFocoMapa] = useState<MapaFoco | null>(null);
  const focoCounterRef = useRef(0);

  const handleLimparFiltrosProgramacao = useCallback(() => {
    setBusca("");
    setDiaSelecionado("Todos");
    setCircuitoSelecionado("Todos");
  }, []);

  const handleVerBlocoNoMapa = useCallback((bloco: Bloco) => {
    focoCounterRef.current += 1;
    setBlocoFocado(bloco);
    setItemSelecionadoMapa({ kind: "bloco", item: bloco });
    setFocoMapa({
      lat: bloco.lat,
      lng: bloco.lng,
      zoom: 16,
      requestId: focoCounterRef.current,
    });
    setAbaAtiva("mapa");
  }, []);

  const handleVerLocalNoMapa = useCallback((local: LocalServico) => {
    focoCounterRef.current += 1;
    setCategoriaMapa("Todos");
    setItemSelecionadoMapa({ kind: "local", item: local });
    setFocoMapa({
      lat: local.lat,
      lng: local.lng,
      zoom: 16,
      requestId: focoCounterRef.current,
    });
    setAbaAtiva("mapa");
  }, []);

  const handleChangeCategoriaMapa = useCallback(
    (novaCategoria: FiltroCategoriaMapa) => {
      setCategoriaMapa(novaCategoria);
      setItemSelecionadoMapa((atual) => {
        if (!atual || atual.kind !== "local") return atual;
        if (novaCategoria === "Todos") return atual;
        const corresponde =
          novaCategoria === "Táxi"
            ? atual.item.categoria === "Táxi/Transfer"
            : atual.item.categoria === novaCategoria;
        return corresponde ? atual : null;
      });
    },
    []
  );

  const handleSelectLocalNoMapa = useCallback((local: LocalServico) => {
    setItemSelecionadoMapa({ kind: "local", item: local });
  }, []);

  const handleSelectBlocoNoMapa = useCallback((bloco: Bloco) => {
    setItemSelecionadoMapa({ kind: "bloco", item: bloco });
  }, []);

  const handleClearMapaSelection = useCallback(() => {
    setItemSelecionadoMapa(null);
  }, []);

  const isMapa = abaAtiva === "mapa";

  return (
    <div
      className={`w-full flex flex-col bg-[#F8FAFC] relative ${
        isMapa
          ? "h-[100dvh] overflow-hidden"
          : "h-[100dvh] overflow-hidden md:h-auto md:min-h-screen md:overflow-visible"
      }`}
    >
      <DesktopHeader abaAtiva={abaAtiva} onSelectAba={setAbaAtiva} />

      {abaAtiva === "programacao" && (
        <ProgramacaoTab
          blocos={blocos}
          busca={busca}
          diaSelecionado={diaSelecionado}
          circuitoSelecionado={circuitoSelecionado}
          onChangeBusca={setBusca}
          onChangeDia={setDiaSelecionado}
          onChangeCircuito={setCircuitoSelecionado}
          onLimparFiltros={handleLimparFiltrosProgramacao}
          onVerNoMapa={handleVerBlocoNoMapa}
        />
      )}

      {abaAtiva === "mapa" && (
        <MapaTab
          locais={locais}
          categoriaSelecionada={categoriaMapa}
          blocoFocado={blocoFocado}
          itemSelecionado={itemSelecionadoMapa}
          foco={focoMapa}
          onChangeCategoria={handleChangeCategoriaMapa}
          onSelectLocal={handleSelectLocalNoMapa}
          onSelectBloco={handleSelectBlocoNoMapa}
          onClearSelection={handleClearMapaSelection}
        />
      )}

      {abaAtiva === "servicos" && (
        <ServicosTab locais={locais} onVerNoMapa={handleVerLocalNoMapa} />
      )}

      {!isMapa && (
        <footer className="hidden md:block border-t border-slate-200 bg-white mt-auto">
          <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between text-xs font-semibold text-slate-600">
            <p>
              <strong className="font-extrabold text-slate-900">
                Guia Folia BA
              </strong>{" "}
              — Guia interativo de programação e serviços do Carnaval de Salvador.
            </p>
            <p>Versão leve otimizada para redes 3G/4G.</p>
          </div>
        </footer>
      )}

      <BottomNav abaAtiva={abaAtiva} onSelectAba={setAbaAtiva} />
    </div>
  );
}
