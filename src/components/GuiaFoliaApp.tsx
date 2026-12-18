"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import type {
  AbaAtiva,
  AnuncioBanner,
  Bloco,
  Circuito,
  ConfiguracoesSite,
  ContatoEmergencia,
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
  anuncios: AnuncioBanner[];
  emergencias: ContatoEmergencia[];
  config: ConfiguracoesSite;
}

export function GuiaFoliaApp({
  blocos,
  locais,
  anuncios,
  emergencias,
  config,
}: GuiaFoliaAppProps) {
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

  const anunciosTopo = useMemo(
    () => anuncios.filter((a) => a.ativo && a.posicao === "topo_programacao"),
    [anuncios]
  );

  const anunciosServicos = useMemo(
    () => anuncios.filter((a) => a.ativo && a.posicao === "servicos_banner"),
    [anuncios]
  );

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
      <DesktopHeader
        abaAtiva={abaAtiva}
        config={config}
        onSelectAba={setAbaAtiva}
      />

      {abaAtiva === "programacao" && (
        <ProgramacaoTab
          blocos={blocos}
          anunciosTopo={anunciosTopo}
          config={config}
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
        <ServicosTab
          locais={locais}
          anunciosServicos={anunciosServicos}
          emergencias={emergencias}
          config={config}
          onVerNoMapa={handleVerLocalNoMapa}
        />
      )}

      {!isMapa && (
        <footer className="hidden md:block border-t border-slate-200 bg-white mt-auto">
          <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4 text-xs font-semibold text-slate-600">
            <p>
              <strong className="font-extrabold text-slate-900">
                {config.nomeSite}
              </strong>{" "}
              — {config.rodapeTexto}
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <span>Versão leve otimizada para redes 3G/4G.</span>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 transition-colors"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Admin
              </Link>
            </div>
          </div>
        </footer>
      )}

      <BottomNav abaAtiva={abaAtiva} onSelectAba={setAbaAtiva} />
    </div>
  );
}
