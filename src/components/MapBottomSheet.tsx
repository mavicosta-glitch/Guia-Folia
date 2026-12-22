"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Camera,
  Clock,
  MapPin,
  MessageCircle,
  Music,
  Navigation,
  X,
} from "lucide-react";
import type { ItemSelecionadoMapa, TipoBloco } from "@/types";
import { buildGoogleMapsUrl, buildWhatsAppUrl } from "@/lib/links";
import {
  calculateDistanceMeters,
  formatDistance,
  type UserCoords,
} from "@/lib/geo";
import { LocalFotosModal } from "./LocalFotosModal";

const BADGE_BLOCO: Record<TipoBloco, { label: string; className: string }> = {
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

interface MapBottomSheetProps {
  itemSelecionado: ItemSelecionadoMapa | null;
  userLocation?: UserCoords | null;
  onClose: () => void;
}

export function MapBottomSheet({
  itemSelecionado,
  userLocation,
  onClose,
}: MapBottomSheetProps) {
  const [imgErrorId, setImgErrorId] = useState<string | null>(null);
  const [fotosModalLocalId, setFotosModalLocalId] = useState<string | null>(
    null
  );

  if (!itemSelecionado) {
    return null;
  }

  if (itemSelecionado.kind === "bloco") {
    const bloco = itemSelecionado.item;
    const badge = BADGE_BLOCO[bloco.tipo];
    const mapsUrl = buildGoogleMapsUrl(bloco.lat, bloco.lng);
    const distanciaTexto = userLocation
      ? formatDistance(
          calculateDistanceMeters(
            userLocation.lat,
            userLocation.lng,
            bloco.lat,
            bloco.lng
          )
        )
      : "";

    return (
      <div
        role="dialog"
        aria-label={`Detalhes de ${bloco.nome}`}
        className="absolute bottom-0 inset-x-0 md:bottom-5 md:left-5 md:right-auto md:w-[410px] z-[1050] px-2.5 pb-2.5 md:p-0 pointer-events-none"
      >
        <div
          key={`bloco-${bloco.id}`}
          className="folia-sheet-up pointer-events-auto rounded-2xl bg-white border border-slate-200 shadow-[0_-8px_30px_rgba(15,23,42,0.22)] md:shadow-2xl p-4 md:p-5"
        >
          <div className="md:hidden w-10 h-1 rounded-full bg-slate-300 mx-auto mb-3" />

          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs ${badge.className}`}
              >
                {badge.label}
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                {bloco.circuito}
              </span>
              {distanciaTexto && (
                <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-extrabold text-blue-800">
                  a {distanciaTexto}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhes"
              className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <h2 className="mt-2 text-lg font-extrabold text-slate-950 leading-tight">
            {bloco.nome}
          </h2>

          <div className="mt-2 space-y-1.5 text-sm text-slate-700">
            <p className="flex items-center gap-2 font-semibold">
              <Music
                className="h-4 w-4 text-[#FF5A1F] shrink-0"
                aria-hidden="true"
              />
              <span>{bloco.artista}</span>
            </p>
            <p className="flex items-center gap-2 font-semibold">
              <Clock
                className="h-4 w-4 text-slate-500 shrink-0"
                aria-hidden="true"
              />
              <span>
                {bloco.dia} às {bloco.horario} • Ponto de referência no circuito
              </span>
            </p>
          </div>

          <div className="mt-4">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              Como Chegar (Google Maps)
            </a>
          </div>
        </div>
      </div>
    );
  }

  const local = itemSelecionado.item;
  const mapsUrl = buildGoogleMapsUrl(local.lat, local.lng);
  const distanciaTexto = userLocation
    ? formatDistance(
        calculateDistanceMeters(
          userLocation.lat,
          userLocation.lng,
          local.lat,
          local.lng
        )
      )
    : "";
  const whatsappUrl = buildWhatsAppUrl(
    local.whatsapp,
    `Olá! Vi ${local.nome} no Guia Folia BA e gostaria de mais informações.`
  );

  const fotosLista =
    local.fotos && local.fotos.length > 0
      ? local.fotos.filter(Boolean).slice(0, 5)
      : local.imagemUrl?.trim()
        ? [local.imagemUrl.trim()]
        : [];

  const capaUrl = fotosLista[0] ?? "";
  const showImage = Boolean(capaUrl) && imgErrorId !== local.id;
  const isFotosOpen = fotosModalLocalId === local.id;

  return (
    <>
      <div
        role="dialog"
        aria-label={`Detalhes de ${local.nome}`}
        className="absolute bottom-0 inset-x-0 md:bottom-5 md:left-5 md:right-auto md:w-[410px] z-[1050] px-2.5 pb-2.5 md:p-0 pointer-events-none"
      >
        <div
          key={`local-${local.id}`}
          className={`folia-sheet-up pointer-events-auto rounded-2xl bg-white shadow-[0_-8px_30px_rgba(15,23,42,0.22)] md:shadow-2xl p-4 md:p-5 border-2 ${
            local.isPatrocinado ? "border-[#EAB308]" : "border-slate-200"
          }`}
        >
          <div className="md:hidden w-10 h-1 rounded-full bg-slate-300 mx-auto mb-3" />

          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {local.isPatrocinado && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-[#EAB308] px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
                  <BadgeCheck
                    className="h-3.5 w-3.5 text-[#CA8A04]"
                    aria-hidden="true"
                  />
                  Destaque Verificado
                </span>
              )}
              <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                {local.categoria}
              </span>
              {distanciaTexto && (
                <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-extrabold text-blue-800">
                  a {distanciaTexto}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhes"
              className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2.5 flex items-start gap-3">
            {showImage && (
              <button
                type="button"
                onClick={() => setFotosModalLocalId(local.id)}
                aria-label={`Abrir fotos de ${local.nome}`}
                className="relative h-16 w-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 cursor-pointer group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={capaUrl}
                  alt={local.nome}
                  loading="lazy"
                  onError={() => setImgErrorId(local.id)}
                  className="h-full w-full object-cover group-hover:scale-105 transition"
                />
              </button>
            )}

            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-extrabold text-slate-950 leading-tight">
                {local.nome}
              </h2>
              <p className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-slate-700">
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
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Clock
                  className="h-4 w-4 text-slate-500 shrink-0"
                  aria-hidden="true"
                />
                <span>{local.horario}</span>
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div
              className={`grid gap-2.5 ${
                whatsappUrl ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                Como Chegar
              </a>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFotosModalLocalId(local.id)}
              className="w-full h-11 rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] active:scale-[0.99] text-white font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
            >
              <Camera className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
              <span>FOTOS</span>
              {fotosLista.length > 0 && (
                <span className="rounded-full bg-white/25 px-2 py-0.5 text-xs font-black leading-none">
                  {fotosLista.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <LocalFotosModal
        open={isFotosOpen}
        nomeEmpresa={local.nome}
        categoria={local.categoria}
        fotos={fotosLista}
        onClose={() => setFotosModalLocalId(null)}
      />
    </>
  );
}
