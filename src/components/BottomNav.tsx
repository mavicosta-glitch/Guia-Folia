"use client";

import { CalendarDays, MapPin, Store } from "lucide-react";
import type { AbaAtiva } from "@/types";

interface BottomNavProps {
  abaAtiva: AbaAtiva;
  onSelectAba: (aba: AbaAtiva) => void;
}

const TABS: {
  id: AbaAtiva;
  label: string;
  Icon: typeof CalendarDays;
}[] = [
  { id: "programacao", label: "Programação", Icon: CalendarDays },
  { id: "mapa", label: "Mapa", Icon: MapPin },
  { id: "servicos", label: "Serviços", Icon: Store },
];

export function BottomNav({ abaAtiva, onSelectAba }: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="md:hidden shrink-0 z-[1100] bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.07)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 h-16">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = abaAtiva === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectAba(id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF5A1F] ${
                isActive
                  ? "text-[#D9410C]"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-12 rounded-b-full bg-[#FF5A1F]"
                />
              )}
              <Icon
                className={`h-5 w-5 ${
                  isActive ? "stroke-[2.5] text-[#FF5A1F]" : "stroke-[2]"
                }`}
                aria-hidden="true"
              />
              <span
                className={`text-xs leading-none ${
                  isActive ? "font-extrabold" : "font-semibold"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
