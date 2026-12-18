"use client";

import { useMemo } from "react";
import {
  Clock,
  ExternalLink,
  MapPin,
  Music,
  Search,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import type { Bloco, Circuito, DiaCarnaval, TipoBloco } from "@/types";
import { normalizeText } from "@/lib/links";

/**
 * ============================================================================
 * PATROCÍNIO MASTER (EDITÁVEL)
 * Altere os dados abaixo para configurar o banner no topo da Programação.
 * Defina `ativo: false` para ocultar o banner.
 * ============================================================================
 */
export const PATROCINIO_MASTER = {
  ativo: true,
  selo: "Oferecimento",
  marca: "Energia da Bahia Telecom",
  descricao: "5G nos circuitos para você curtir e compartilhar tudo.",
  textoBotao: "Conhecer",
  url: "https://example.com/patrocinador-master",
} as const;

const DIAS_FILTRO: ("Todos" | DiaCarnaval)[] = [
  "Todos",
  "Qui",
  "Sex",
  "Sab",
  "Dom",
  "Seg",
  "Ter",
];

const CIRCUITOS_FILTRO: ("Todos" | Circuito)[] = [
  "Todos",
  "Barra-Ondina",
  "Campo Grande",
  "Pelourinho",
];

const BADGE_POR_TIPO: Record<
  TipoBloco,
  { label: string; className: string }
> = {
  Pipoca: {
    label: "Pipoca Gratuita",
    className:
      "bg-emerald-100 text-emerald-950 border border-emerald-400 font-extrabold",
  },
  Bloco: {
    label: "Bloco",
    className:
      "bg-orange-100 text-orange-950 border border-[#FF5A1F]/50 font-extrabold",
  },
  Camarote: {
    label: "Camarote",
    className:
      "bg-amber-100 text-amber-950 border border-[#EAB308] font-extrabold",
  },
};

interface ProgramacaoTabProps {
  blocos: Bloco[];
  busca: string;
  diaSelecionado: "Todos" | DiaCarnaval;
  circuitoSelecionado: "Todos" | Circuito;
  onChangeBusca: (valor: string) => void;
  onChangeDia: (dia: "Todos" | DiaCarnaval) => void;
  onChangeCircuito: (circuito: "Todos" | Circuito) => void;
  onLimparFiltros: () => void;
  onVerNoMapa: (bloco: Bloco) => void;
}

export function ProgramacaoTab({
  blocos,
  busca,
  diaSelecionado,
  circuitoSelecionado,
  onChangeBusca,
  onChangeDia,
  onChangeCircuito,
  onLimparFiltros,
  onVerNoMapa,
}: ProgramacaoTabProps) {
  const blocosFiltrados = useMemo(() => {
    const termo = normalizeText(busca);
    return blocos.filter((bloco) => {
      if (diaSelecionado !== "Todos" && bloco.dia !== diaSelecionado) {
        return false;
      }
      if (
        circuitoSelecionado !== "Todos" &&
        bloco.circuito !== circuitoSelecionado
      ) {
        return false;
      }
      if (termo) {
        const alvo = normalizeText(`${bloco.nome} ${bloco.artista}`);
        if (!alvo.includes(termo)) {
          return false;
        }
      }
      return true;
    });
  }, [blocos, busca, diaSelecionado, circuitoSelecionado]);

  const temFiltroAtivo =
    busca.trim().length > 0 ||
    diaSelecionado !== "Todos" ||
    circuitoSelecionado !== "Todos";

  return (
    <div className="flex-1 overflow-y-auto md:overflow-visible bg-[#F8FAFC]">
      {/* Topo mobile com Logo (no desktop o logo fica na navbar superior) + Patrocínio Master */}
      <header className="bg-white border-b border-slate-200 px-4 pt-4 pb-3.5 md:bg-transparent md:border-b-0 md:px-0 md:pt-6 md:pb-0">
        <div className="md:max-w-6xl md:mx-auto md:px-6">
          <div className="flex items-center justify-between gap-2 md:hidden">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl bg-[#FF5A1F] text-white flex items-center justify-center shadow-xs shrink-0">
                <Sun className="h-6 w-6 stroke-[2.4]" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-slate-950 leading-none">
                  Guia Folia <span className="text-[#FF5A1F]">BA</span>
                </h1>
                <p className="text-xs font-semibold text-slate-600 mt-0.5">
                  Carnaval de Salvador • Programação Oficial
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-800 shrink-0">
              <span
                className="h-2 w-2 rounded-full bg-[#16A34A]"
                aria-hidden="true"
              />
              Ao vivo
            </span>
          </div>

          {/* Banner compacto de Patrocínio Master */}
          {PATROCINIO_MASTER.ativo && (
            <div className="mt-3 md:mt-0 rounded-xl md:rounded-2xl bg-amber-50 border border-[#EAB308] px-3 py-2.5 md:px-5 md:py-3.5 flex items-center justify-between gap-3 md:gap-6 shadow-2xs">
              <div className="min-w-0 md:flex md:items-center md:gap-3">
                <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#EAB308] px-1.5 py-0.5 md:px-2 md:py-1 text-[10px] md:text-[11px] font-black uppercase tracking-wider text-slate-950">
                    <Sparkles className="h-2.5 w-2.5 md:h-3 md:w-3" aria-hidden="true" />
                    {PATROCINIO_MASTER.selo}
                  </span>
                  <span className="text-xs md:text-sm font-extrabold text-slate-950 truncate">
                    {PATROCINIO_MASTER.marca}
                  </span>
                </div>
                <span
                  className="hidden md:inline text-amber-500 font-bold"
                  aria-hidden="true"
                >
                  •
                </span>
                <p className="text-[11px] md:text-sm font-medium text-slate-800 mt-1 md:mt-0 line-clamp-1">
                  {PATROCINIO_MASTER.descricao}
                </p>
              </div>
              <a
                href={PATROCINIO_MASTER.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg md:rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs md:text-sm font-bold px-3 py-2 md:px-4 md:py-2.5 transition-colors"
              >
                {PATROCINIO_MASTER.textoBotao}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </header>

      {/* Container centralizado em desktop */}
      <div className="md:max-w-6xl md:mx-auto md:px-6">
        {/* Busca e Filtros */}
        <section
          aria-label="Busca e filtros de programação"
          className="px-4 pt-3.5 pb-2 md:px-0 md:pt-6 md:pb-4 space-y-3 md:space-y-4"
        >
          <div className="space-y-3 md:space-y-4 md:bg-white md:border md:border-slate-300/85 md:rounded-2xl md:p-5 md:shadow-sm">
            {/* Cabeçalho de seção desktop + Campo de busca em tempo real */}
            <div className="md:flex md:items-center md:justify-between md:gap-6">
              <div className="hidden md:block">
                <h1 className="text-2xl font-black tracking-tight text-slate-950">
                  Programação dos Circuitos
                </h1>
                <p className="text-sm font-medium text-slate-600 mt-0.5">
                  Encontre pipocas gratuitas, blocos e camarotes em Salvador.
                </p>
              </div>

              <div className="relative md:w-full md:max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={busca}
                  onChange={(e) => onChangeBusca(e.target.value)}
                  placeholder="Buscar por bloco ou artista..."
                  aria-label="Buscar por nome do bloco ou artista"
                  className="w-full h-12 rounded-xl bg-white md:bg-[#F8FAFC] border border-slate-300 pl-10 pr-10 text-base font-medium text-slate-950 placeholder:text-slate-500 shadow-2xs focus:outline-none focus:bg-white focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/25"
                />
                {busca && (
                  <button
                    type="button"
                    onClick={() => onChangeBusca("")}
                    aria-label="Limpar busca"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Filtros por Dia e por Circuito */}
            <div className="space-y-3 lg:space-y-0 lg:flex lg:items-end lg:justify-between lg:gap-6 md:pt-1 md:border-t md:border-slate-100">
              {/* Filtro horizontal por Dia */}
              <div>
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                  Dia
                </span>
                <div
                  role="group"
                  aria-label="Filtrar por dia"
                  className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 md:flex-wrap md:overflow-visible"
                >
                  {DIAS_FILTRO.map((dia) => {
                    const ativo = diaSelecionado === dia;
                    return (
                      <button
                        key={dia}
                        type="button"
                        onClick={() => onChangeDia(dia)}
                        aria-pressed={ativo}
                        className={`shrink-0 h-9 px-3.5 rounded-full text-sm transition-colors cursor-pointer border ${
                          ativo
                            ? "bg-[#FF5A1F] text-white border-[#FF5A1F] font-extrabold shadow-xs"
                            : "bg-white text-slate-800 border-slate-300 font-semibold hover:bg-slate-100"
                        }`}
                      >
                        {dia}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filtro horizontal por Circuito */}
              <div>
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                  Circuito
                </span>
                <div
                  role="group"
                  aria-label="Filtrar por circuito"
                  className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 md:flex-wrap md:overflow-visible"
                >
                  {CIRCUITOS_FILTRO.map((circuito) => {
                    const ativo = circuitoSelecionado === circuito;
                    return (
                      <button
                        key={circuito}
                        type="button"
                        onClick={() => onChangeCircuito(circuito)}
                        aria-pressed={ativo}
                        className={`shrink-0 h-9 px-3.5 rounded-full text-sm transition-colors cursor-pointer border ${
                          ativo
                            ? "bg-slate-950 text-white border-slate-950 font-extrabold shadow-xs"
                            : "bg-white text-slate-800 border-slate-300 font-semibold hover:bg-slate-100"
                        }`}
                      >
                        {circuito}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Contagem e botão limpar filtros */}
          <div className="flex items-center justify-between pt-1">
            <p className="text-xs md:text-sm font-bold text-slate-700">
              {blocosFiltrados.length}{" "}
              {blocosFiltrados.length === 1
                ? "atração encontrada"
                : "atrações encontradas"}
            </p>
            {temFiltroAtivo && (
              <button
                type="button"
                onClick={onLimparFiltros}
                className="text-xs md:text-sm font-extrabold text-[#D9410C] hover:underline cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </section>

        {/* Lista / Grid de Cards dos Blocos */}
        <main className="px-4 pt-1 pb-6 md:px-0 md:pb-12">
          {blocosFiltrados.length === 0 ? (
            <div className="rounded-2xl bg-white border-2 border-slate-300 p-8 text-center shadow-sm">
              <p className="text-base md:text-lg font-extrabold text-slate-900">
                Nenhuma atração encontrada
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Tente outro dia, circuito ou termo de busca.
              </p>
              <button
                type="button"
                onClick={onLimparFiltros}
                className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] text-white text-sm font-bold px-5 py-2.5 cursor-pointer transition-colors"
              >
                Mostrar toda a programação
              </button>
            </div>
          ) : (
            <div className="space-y-3 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-5">
              {blocosFiltrados.map((bloco) => {
                const badge = BADGE_POR_TIPO[bloco.tipo];
                return (
                  <article
                    key={bloco.id}
                    className="rounded-2xl bg-white border-2 border-slate-300/90 p-4 md:p-5 shadow-[0_3px_10px_rgba(15,23,42,0.08)] md:hover:border-[#FF5A1F]/70 md:hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)] md:hover:-translate-y-0.5 transition-all flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs leading-none ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs font-extrabold text-slate-900">
                          <span>{bloco.dia}</span>
                          <span className="text-slate-400" aria-hidden="true">
                            •
                          </span>
                          <Clock
                            className="h-3.5 w-3.5 text-[#FF5A1F]"
                            aria-hidden="true"
                          />
                          <span>{bloco.horario}</span>
                        </div>
                      </div>

                      <h2 className="text-lg font-extrabold text-slate-950 leading-snug">
                        {bloco.nome}
                      </h2>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                        <Music
                          className="h-4 w-4 text-slate-500 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{bloco.artista}</span>
                      </p>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 min-w-0">
                        <MapPin
                          className="h-4 w-4 text-[#FF5A1F] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{bloco.circuito}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => onVerNoMapa(bloco)}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] active:scale-[0.98] text-white text-sm font-extrabold px-3.5 py-2.5 shadow-xs transition cursor-pointer"
                      >
                        <MapPin
                          className="h-4 w-4 stroke-[2.4]"
                          aria-hidden="true"
                        />
                        Ver no mapa
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
