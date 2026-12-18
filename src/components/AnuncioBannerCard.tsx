"use client";

import { useState } from "react";
import { ExternalLink, Sparkles } from "lucide-react";
import type { AnuncioBanner, CorAnuncio } from "@/types";

const ESTILO_POR_COR: Record<
  CorAnuncio,
  {
    wrapper: string;
    selo: string;
    marca: string;
    descricao: string;
    dot: string;
    botao: string;
  }
> = {
  dourado: {
    wrapper: "bg-amber-50 border-[#EAB308]",
    selo: "bg-[#EAB308] text-slate-950",
    marca: "text-slate-950",
    descricao: "text-slate-800",
    dot: "text-amber-500",
    botao: "bg-slate-950 hover:bg-slate-800 text-white",
  },
  laranja: {
    wrapper: "bg-orange-50 border-[#FF5A1F]",
    selo: "bg-[#FF5A1F] text-white",
    marca: "text-slate-950",
    descricao: "text-slate-800",
    dot: "text-[#FF5A1F]",
    botao: "bg-[#FF5A1F] hover:bg-[#E54810] text-white",
  },
  escuro: {
    wrapper: "bg-slate-950 border-[#EAB308]",
    selo: "bg-[#EAB308] text-slate-950",
    marca: "text-white",
    descricao: "text-slate-200",
    dot: "text-[#EAB308]",
    botao: "bg-[#FF5A1F] hover:bg-[#E54810] text-white",
  },
};

export function AnuncioBannerCard({ anuncio }: { anuncio: AnuncioBanner }) {
  const [imgFailed, setImgFailed] = useState(false);
  const estilo = ESTILO_POR_COR[anuncio.corDestaque] ?? ESTILO_POR_COR.dourado;
  const mostrarImg = Boolean(anuncio.imagemUrl?.trim()) && !imgFailed;

  return (
    <div
      className={`rounded-xl md:rounded-2xl border px-3 py-2.5 md:px-5 md:py-3.5 flex items-center justify-between gap-3 md:gap-6 shadow-2xs ${estilo.wrapper}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {mostrarImg && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={anuncio.imagemUrl}
            alt={anuncio.marca}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-10 w-10 md:h-11 md:w-11 rounded-lg object-cover border border-black/10 shrink-0 bg-white"
          />
        )}

        <div className="min-w-0 md:flex md:items-center md:gap-3">
          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            <span
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 md:px-2 md:py-1 text-[10px] md:text-[11px] font-black uppercase tracking-wider ${estilo.selo}`}
            >
              <Sparkles
                className="h-2.5 w-2.5 md:h-3 md:w-3"
                aria-hidden="true"
              />
              {anuncio.selo}
            </span>
            <span
              className={`text-xs md:text-sm font-extrabold truncate ${estilo.marca}`}
            >
              {anuncio.marca}
            </span>
          </div>
          <span
            className={`hidden md:inline font-bold ${estilo.dot}`}
            aria-hidden="true"
          >
            •
          </span>
          <p
            className={`text-[11px] md:text-sm font-medium mt-1 md:mt-0 line-clamp-1 ${estilo.descricao}`}
          >
            {anuncio.descricao}
          </p>
        </div>
      </div>

      <a
        href={anuncio.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg md:rounded-xl text-xs md:text-sm font-bold px-3 py-2 md:px-4 md:py-2.5 transition-colors ${estilo.botao}`}
      >
        {anuncio.textoBotao}
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}
