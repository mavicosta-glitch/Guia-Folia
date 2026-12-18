"use client";

import { CalendarDays, MapPin, Store, Sun } from "lucide-react";
import type { AbaAtiva, ConfiguracoesSite } from "@/types";

interface DesktopHeaderProps {
  abaAtiva: AbaAtiva;
  config: ConfiguracoesSite;
  onSelectAba: (aba: AbaAtiva) => void;
}

const NAV_ITEMS: {
  id: AbaAtiva;
  label: string;
  Icon: typeof CalendarDays;
}[] = [
  { id: "programacao", label: "Programação", Icon: CalendarDays },
  { id: "mapa", label: "Mapa Interativo", Icon: MapPin },
  { id: "servicos", label: "Serviços e Emergência", Icon: Store },
];

export function renderSiteBrandTitle(nomeSite: string) {
  const parts = nomeSite.trim().split(" ");
  if (parts.length <= 1) return nomeSite;
  const last = parts.pop();
  return (
    <>
      {parts.join(" ")} <span className="text-[#FF5A1F]">{last}</span>
    </>
  );
}

export function DesktopHeader({
  abaAtiva,
  config,
  onSelectAba,
}: DesktopHeaderProps) {
  return (
    <header className="hidden md:block sticky top-0 z-[1100] bg-white/95 backdrop-blur-xs border-b border-slate-200 shadow-2xs shrink-0">
      <div className="max-w-6xl mx-auto px-6 h-[72px] flex items-center justify-between gap-6">
        {/* Marca */}
        <button
          type="button"
          onClick={() => onSelectAba("programacao")}
          className="flex items-center gap-3 text-left cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded-xl"
        >
          <div className="h-10 w-10 rounded-xl bg-[#FF5A1F] text-white flex items-center justify-center shadow-xs group-hover:bg-[#E54810] transition-colors shrink-0">
            <Sun className="h-6 w-6 stroke-[2.4]" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-xl font-black tracking-tight text-slate-950 leading-none">
              {renderSiteBrandTitle(config.nomeSite)}
            </span>
            <span className="block text-xs font-semibold text-slate-600 mt-0.5">
              {config.subtituloSite}
            </span>
          </div>
        </button>

        {/* Navegação horizontal de site */}
        <nav
          aria-label="Navegação principal desktop"
          className="flex items-center gap-1.5"
        >
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = abaAtiva === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectAba(id)}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                  isActive
                    ? "bg-[#FF5A1F] text-white font-extrabold shadow-xs"
                    : "text-slate-700 font-bold hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                <Icon className="h-4 w-4 stroke-[2.3]" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Indicador de status */}
        {config.exibirBadgeStatus && (
          <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800 shrink-0">
            <span
              className="h-2 w-2 rounded-full bg-[#16A34A]"
              aria-hidden="true"
            />
            {config.badgeStatus}
          </span>
        )}
      </div>
    </header>
  );
}
