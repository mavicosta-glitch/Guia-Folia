"use client";

import { useMemo } from "react";
import {
  BadgeCheck,
  Clock,
  Flame,
  HeartPulse,
  MapPin,
  Megaphone,
  MessageCircle,
  PhoneCall,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type {
  AnuncioBanner,
  ConfiguracoesSite,
  ContatoEmergencia,
  CorEmergencia,
  IconeEmergencia,
  LocalServico,
} from "@/types";
import { buildWhatsAppUrl } from "@/lib/links";
import { AnuncioBannerCard } from "./AnuncioBannerCard";

const ICONE_EMERGENCIA_MAP: Record<IconeEmergencia, typeof PhoneCall> = {
  heart: HeartPulse,
  shield: ShieldAlert,
  flame: Flame,
  phone: PhoneCall,
};

const COR_EMERGENCIA_MAP: Record<
  CorEmergencia,
  { accentClass: string; cardBorderClass: string }
> = {
  vermelho: {
    accentClass: "bg-red-600 text-white",
    cardBorderClass: "border-red-200 hover:border-red-400",
  },
  escuro: {
    accentClass: "bg-slate-900 text-white",
    cardBorderClass: "border-slate-300 hover:border-slate-500",
  },
  laranja: {
    accentClass: "bg-[#FF5A1F] text-white",
    cardBorderClass: "border-orange-200 hover:border-[#FF5A1F]",
  },
  azul: {
    accentClass: "bg-blue-600 text-white",
    cardBorderClass: "border-blue-200 hover:border-blue-400",
  },
};

interface ServicosTabProps {
  locais: LocalServico[];
  anunciosServicos: AnuncioBanner[];
  emergencias: ContatoEmergencia[];
  config: ConfiguracoesSite;
  onVerNoMapa: (local: LocalServico) => void;
}

export function ServicosTab({
  locais,
  anunciosServicos,
  emergencias,
  config,
  onVerNoMapa,
}: ServicosTabProps) {
  const patrocinados = useMemo(
    () => locais.filter((local) => local.isPatrocinado),
    [locais]
  );

  const anunciarWhatsappUrl =
    buildWhatsAppUrl(
      config.anunciarWhatsappNumero,
      config.anunciarWhatsappMensagem
    ) ?? "#";

  return (
    <div className="flex-1 overflow-y-auto md:overflow-visible bg-[#F8FAFC]">
      {/* Cabeçalho da Aba Serviços */}
      <header className="bg-white border-b border-slate-200 px-4 pt-4 pb-3.5 md:bg-transparent md:border-b-0 md:px-0 md:pt-8 md:pb-2">
        <div className="md:max-w-6xl md:mx-auto md:px-6">
          <div className="flex items-center gap-2">
            <Sparkles
              className="h-5 w-5 md:h-6 md:w-6 text-[#EAB308]"
              aria-hidden="true"
            />
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-950">
              Serviços &amp; Destaques
            </h1>
          </div>
          <p className="text-xs md:text-sm font-semibold text-slate-600 mt-1">
            Parceiros verificados nos circuitos e contatos rápidos de emergência.
          </p>
        </div>
      </header>

      <main className="px-4 py-4 md:max-w-6xl md:mx-auto md:px-6 md:py-6 space-y-6 md:space-y-10 pb-8 md:pb-14">
        {/* Banners promocionais opcionais da aba Serviços */}
        {anunciosServicos.length > 0 && (
          <div className="space-y-2.5">
            {anunciosServicos.map((anuncio) => (
              <AnuncioBannerCard key={anuncio.id} anuncio={anuncio} />
            ))}
          </div>
        )}

        {/* Seção 1: Destaques Recomendados (somente isPatrocinado: true) */}
        <section aria-labelledby="heading-destaques">
          <div className="flex items-center justify-between gap-2 mb-3 md:mb-4">
            <h2
              id="heading-destaques"
              className="text-base md:text-lg font-extrabold text-slate-950 flex items-center gap-1.5"
            >
              <BadgeCheck
                className="h-5 w-5 text-[#CA8A04]"
                aria-hidden="true"
              />
              Destaques Recomendados
            </h2>
            <span className="rounded-full bg-amber-100 border border-[#EAB308] px-2.5 py-0.5 text-[11px] md:text-xs font-extrabold text-amber-950">
              {patrocinados.length} verificados
            </span>
          </div>

          {patrocinados.length === 0 ? (
            <div className="rounded-2xl bg-white border-2 border-slate-200 p-6 text-center text-sm font-semibold text-slate-600">
              Nenhum parceiro em destaque cadastrado no momento.
            </div>
          ) : (
            <div className="space-y-3 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-5">
              {patrocinados.map((local) => {
                const whatsappUrl = buildWhatsAppUrl(
                  local.whatsapp,
                  `Olá! Encontrei ${local.nome} nos Destaques do ${config.nomeSite} e gostaria de informações.`
                );

                return (
                  <article
                    key={local.id}
                    className="rounded-2xl bg-white border-2 border-[#EAB308]/80 p-4 md:p-5 shadow-[0_3px_10px_rgba(15,23,42,0.08)] md:hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)] md:hover:-translate-y-0.5 transition-all flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-[#EAB308] px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950">
                          <BadgeCheck
                            className="h-3.5 w-3.5 text-[#CA8A04]"
                            aria-hidden="true"
                          />
                          Destaque Verificado
                        </span>
                        <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
                          {local.categoria}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-lg font-extrabold text-slate-950 leading-snug">
                        {local.nome}
                      </h3>

                      <div className="mt-1.5 space-y-1 text-sm text-slate-700">
                        <p className="flex items-start gap-1.5 font-medium">
                          <MapPin
                            className="h-4 w-4 text-[#FF5A1F] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>
                            <strong className="font-bold text-slate-900">
                              {local.bairro}
                            </strong>{" "}
                            — {local.endereco}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5 font-semibold">
                          <Clock
                            className="h-4 w-4 text-slate-500 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{local.horario}</span>
                        </p>
                      </div>
                    </div>

                    <div
                      className={`mt-3.5 pt-3 border-t border-slate-200 grid gap-2.5 ${
                        whatsappUrl ? "grid-cols-2" : "grid-cols-1"
                      }`}
                    >
                      {whatsappUrl && (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-11 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                        >
                          <MessageCircle
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                          WhatsApp
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => onVerNoMapa(local)}
                        className="h-11 rounded-xl bg-slate-950 hover:bg-slate-800 active:scale-[0.98] text-white text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer"
                      >
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                        Ver no mapa
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Seções 2 e 3: Monetização B2B e Emergência lado a lado no desktop */}
        <div className="space-y-6 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
          {/* Seção 2: Card de Monetização B2B */}
          <section
            aria-labelledby="heading-anunciar"
            className="lg:col-span-5"
          >
            <div className="rounded-2xl bg-slate-950 text-white p-5 md:p-6 border-2 border-[#EAB308] shadow-md">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAB308] text-slate-950 px-3 py-1 text-xs font-black uppercase tracking-wide">
                <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                Para Empresas e Comércios
              </div>

              <h2
                id="heading-anunciar"
                className="mt-3 text-lg md:text-xl font-extrabold leading-snug text-white"
              >
                {config.anunciarTitulo}
              </h2>

              <p className="mt-1.5 text-sm font-medium text-slate-200 leading-relaxed">
                {config.anunciarDescricao}
              </p>

              <a
                href={anunciarWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 w-full h-12 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                {config.anunciarTextoBotao}
              </a>
            </div>
          </section>

          {/* Seção 3: Emergência e Utilidade */}
          <section
            aria-labelledby="heading-emergencia"
            className="lg:col-span-7"
          >
            <div className="mb-3 md:mb-4">
              <h2
                id="heading-emergencia"
                className="text-base md:text-lg font-extrabold text-slate-950"
              >
                Emergência e Utilidade
              </h2>
              <p className="text-xs md:text-sm font-semibold text-slate-600 mt-0.5">
                Toque para discagem direta imediata (ligação gratuita)
              </p>
            </div>

            <div className="space-y-2.5 md:space-y-3">
              {emergencias.map((contato) => {
                const Icon =
                  ICONE_EMERGENCIA_MAP[contato.icone] ?? PhoneCall;
                const cor =
                  COR_EMERGENCIA_MAP[contato.cor] ?? COR_EMERGENCIA_MAP.vermelho;
                const telHref = `tel:${contato.numero.replace(/[^0-9+*#]/g, "")}`;

                return (
                  <a
                    key={contato.id}
                    href={telHref}
                    aria-label={`Ligar para ${contato.titulo} no número ${contato.numero}`}
                    className={`flex items-center justify-between gap-3 rounded-2xl bg-white border-2 p-3.5 md:p-4 shadow-2xs active:scale-[0.99] transition ${cor.cardBorderClass}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${cor.accentClass}`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-base font-extrabold text-slate-950 leading-tight">
                          {contato.titulo}
                        </p>
                        <p className="text-xs md:text-sm font-semibold text-slate-600 mt-0.5 truncate">
                          {contato.subtitulo}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2 rounded-xl bg-slate-100 border border-slate-200 px-3.5 py-2.5">
                      <PhoneCall
                        className="h-4 w-4 text-slate-900"
                        aria-hidden="true"
                      />
                      <span className="text-xl font-black tracking-tight text-slate-950 leading-none">
                        {contato.numero}
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
