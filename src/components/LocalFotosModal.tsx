"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  X,
} from "lucide-react";

interface LocalFotosModalProps {
  open: boolean;
  nomeEmpresa: string;
  categoria?: string;
  fotos: string[];
  onClose: () => void;
}

export function LocalFotosModal({
  open,
  nomeEmpresa,
  categoria,
  fotos,
  onClose,
}: LocalFotosModalProps) {
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [erros, setErros] = useState<Record<number, boolean>>({});
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      setIndiceAtual(0);
      setErros({});
    }
  }, [open, nomeEmpresa]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight" && fotos.length > 1) {
        setIndiceAtual((prev) => (prev + 1) % fotos.length);
      } else if (e.key === "ArrowLeft" && fotos.length > 1) {
        setIndiceAtual((prev) => (prev - 1 + fotos.length) % fotos.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, fotos.length, onClose]);

  if (!open) return null;

  const total = fotos.length;
  const safeIndex = Math.min(indiceAtual, Math.max(0, total - 1));
  const fotoAtual = fotos[safeIndex];

  const irAnterior = () => {
    if (total <= 1) return;
    setIndiceAtual((prev) => (prev - 1 + total) % total);
  };

  const irProxima = () => {
    if (total <= 1) return;
    setIndiceAtual((prev) => (prev + 1) % total);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || total <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (delta > 45) {
      irAnterior();
    } else if (delta < -45) {
      irProxima();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Fotos de ${nomeEmpresa}`}
      className="fixed inset-0 z-[1500] bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        {/* Topo da Galeria */}
        <div className="px-4 py-3.5 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-white truncate">
                {nomeEmpresa}
              </h3>
              {total > 0 && (
                <span className="shrink-0 rounded-full bg-[#FF5A1F] text-white px-2.5 py-0.5 text-xs font-extrabold">
                  {safeIndex + 1} / {total}
                </span>
              )}
            </div>
            {categoria && (
              <p className="text-xs font-semibold text-slate-400 truncate mt-0.5">
                {categoria} • Galeria de fotos
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar galeria de fotos"
            className="h-9 w-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center shrink-0 cursor-pointer transition"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Área da foto principal */}
        {total === 0 ? (
          <div className="p-10 text-center space-y-3 bg-slate-900">
            <div className="h-14 w-14 rounded-2xl bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
              <Camera className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <p className="text-base font-extrabold text-white">
                Nenhuma foto cadastrada ainda
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Esta empresa ainda não adicionou fotos à galeria.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative bg-black flex items-center justify-center min-h-[280px] sm:min-h-[380px] max-h-[62dvh] select-none overflow-hidden"
            >
              {erros[safeIndex] ? (
                <div className="flex flex-col items-center justify-center gap-2 text-slate-400 p-8">
                  <ImageOff className="h-8 w-8" aria-hidden="true" />
                  <p className="text-xs font-semibold">
                    Não foi possível carregar esta foto.
                  </p>
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${fotoAtual}-${safeIndex}`}
                  src={fotoAtual}
                  alt={`${nomeEmpresa} — foto ${safeIndex + 1} de ${total}`}
                  onError={() =>
                    setErros((prev) => ({ ...prev, [safeIndex]: true }))
                  }
                  className="max-h-[62dvh] w-full object-contain"
                />
              )}

              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={irAnterior}
                    aria-label="Foto anterior"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-slate-950/75 hover:bg-slate-950 border border-white/20 text-white flex items-center justify-center cursor-pointer transition shadow-lg"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={irProxima}
                    aria-label="Próxima foto"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-slate-950/75 hover:bg-slate-950 border border-white/20 text-white flex items-center justify-center cursor-pointer transition shadow-lg"
                  >
                    <ChevronRight className="h-6 w-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Miniaturas quando houver mais de 1 foto */}
            {total > 1 && (
              <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                {fotos.map((url, idx) => {
                  const selecionada = idx === safeIndex;
                  return (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setIndiceAtual(idx)}
                      aria-label={`Ver foto ${idx + 1}`}
                      className={`relative h-14 w-14 sm:h-16 sm:w-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition ${
                        selecionada
                          ? "border-[#FF5A1F] ring-2 ring-[#FF5A1F]/40 scale-105"
                          : "border-slate-700 opacity-65 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Miniatura ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
