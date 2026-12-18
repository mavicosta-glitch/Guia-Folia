"use client";

import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  ImagePlus,
  Link2,
  Loader2,
  Trash2,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { compressImageFile, formatBytes } from "@/lib/imageCompression";

const MAX_FOTOS = 5;

interface AdminFotosGalleryUploadProps {
  fotos: string[];
  onChange: (fotos: string[]) => void;
}

export function AdminFotosGalleryUpload({
  fotos,
  onChange,
}: AdminFotosGalleryUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);

  const restantes = Math.max(0, MAX_FOTOS - fotos.length);

  const handleFilesSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    setErrorText(null);
    setLastSummary(null);

    const files = Array.from(fileList).slice(0, restantes);
    if (files.length === 0) {
      setErrorText(`Limite máximo de ${MAX_FOTOS} fotos atingido.`);
      return;
    }

    if (fileList.length > restantes) {
      setErrorText(
        `Apenas as ${restantes} primeiras fotos foram processadas (limite de ${MAX_FOTOS} fotos por empresa).`
      );
    }

    setUploading(true);
    const supabase = getSupabaseBrowserClient();
    const novasUrls: string[] = [];
    let totalOriginal = 0;
    let totalCompressed = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        const rawFile = files[i];
        if (!rawFile.type.startsWith("image/")) {
          setErrorText(`"${rawFile.name}" não é uma imagem válida e foi ignorada.`);
          continue;
        }

        setStatusText(
          `Comprimindo e enviando foto ${i + 1} de ${files.length}...`
        );

        const result = await compressImageFile(rawFile, {
          maxDimension: 1200,
          targetMaxBytes: 180 * 1024,
        });

        totalOriginal += result.originalBytes;
        totalCompressed += result.compressedBytes;

        const ext = result.mimeType === "image/webp" ? "webp" : "jpg";
        const path = `locais/galeria/${Date.now()}-${i}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;

        const { error } = await supabase.storage
          .from("midia")
          .upload(path, result.file, {
            cacheControl: "31536000",
            contentType: result.mimeType,
            upsert: false,
          });

        if (error) {
          throw error;
        }

        const { data } = supabase.storage.from("midia").getPublicUrl(path);
        novasUrls.push(data.publicUrl);
      }

      if (novasUrls.length > 0) {
        onChange([...fotos, ...novasUrls].slice(0, MAX_FOTOS));
        const pct =
          totalOriginal > 0
            ? Math.max(0, Math.round((1 - totalCompressed / totalOriginal) * 100))
            : 0;
        setLastSummary(
          `${novasUrls.length} ${
            novasUrls.length === 1 ? "foto otimizada" : "fotos otimizadas"
          }: ${formatBytes(totalOriginal)} → ${formatBytes(
            totalCompressed
          )} (-${pct}%)`
        );
      }
    } catch (err) {
      setErrorText(
        err instanceof Error
          ? err.message
          : "Erro ao enviar foto para o Storage do Supabase."
      );
    } finally {
      setUploading(false);
      setStatusText(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleAddManualUrl = () => {
    const clean = manualUrl.trim();
    if (!clean || restantes <= 0) return;
    if (!/^https?:\/\//i.test(clean)) {
      setErrorText("Informe uma URL válida começando com https:// ou http://");
      return;
    }
    setErrorText(null);
    onChange([...fotos, clean].slice(0, MAX_FOTOS));
    setManualUrl("");
    setShowUrlInput(false);
  };

  const handleRemove = (index: number) => {
    const next = fotos.filter((_, idx) => idx !== index);
    onChange(next);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= fotos.length) return;
    const next = [...fotos];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
            <Camera className="h-4 w-4 text-[#FF5A1F]" aria-hidden="true" />
            Fotos da Empresa (até {MAX_FOTOS} fotos)
          </span>
          <p className="text-[11px] font-medium text-slate-600 mt-0.5">
            Compressão automática em WebP leve (~150 KB) ao anexar para não pesar o banco nem o 4G.
          </p>
        </div>

        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold border ${
            fotos.length >= MAX_FOTOS
              ? "bg-amber-100 border-[#EAB308] text-amber-950"
              : "bg-white border-slate-300 text-slate-700"
          }`}
        >
          {fotos.length} / {MAX_FOTOS} fotos
        </span>
      </div>

      {/* Grade dos 5 slots */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {fotos.map((url, index) => (
          <div
            key={`${url}-${index}`}
            className="relative group rounded-xl overflow-hidden bg-white border-2 border-slate-200 aspect-square shadow-2xs"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={`Foto ${index + 1} da empresa`}
              loading="lazy"
              className="h-full w-full object-cover"
            />

            <span className="absolute top-1.5 left-1.5 rounded-md bg-slate-950/85 text-white text-[10px] font-extrabold px-1.5 py-0.5">
              {index === 0 ? "#1 Capa" : `#${index + 1}`}
            </span>

            <div className="absolute inset-x-1 bottom-1 flex items-center justify-between gap-1 bg-slate-950/80 rounded-lg p-1">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                  title="Mover para esquerda"
                  aria-label={`Mover foto ${index + 1} para esquerda`}
                  className="h-6 w-6 rounded-md bg-white/15 hover:bg-white/30 disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === fotos.length - 1}
                  onClick={() => handleMove(index, 1)}
                  title="Mover para direita"
                  aria-label={`Mover foto ${index + 1} para direita`}
                  className="h-6 w-6 rounded-md bg-white/15 hover:bg-white/30 disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleRemove(index)}
                title="Remover foto"
                aria-label={`Remover foto ${index + 1}`}
                className="h-6 w-6 rounded-md bg-red-600 hover:bg-red-500 text-white flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        {/* Slot interativo para anexar novas fotos */}
        {restantes > 0 && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="aspect-square rounded-xl border-2 border-dashed border-slate-300 hover:border-[#FF5A1F] bg-white hover:bg-orange-50/40 disabled:opacity-60 flex flex-col items-center justify-center gap-1.5 p-2 text-center cursor-pointer transition"
          >
            {uploading ? (
              <Loader2 className="h-6 w-6 text-[#FF5A1F] animate-spin" />
            ) : (
              <ImagePlus className="h-6 w-6 text-[#FF5A1F]" />
            )}
            <span className="text-[11px] font-extrabold text-slate-800 leading-tight">
              {uploading ? "Comprimindo..." : "Anexar foto(s)"}
            </span>
            <span className="text-[10px] font-semibold text-slate-500">
              Restam {restantes}
            </span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFilesSelected}
        className="hidden"
      />

      {/* Ação secundária: colar URL manualmente */}
      {restantes > 0 && (
        <div>
          {!showUrlInput ? (
            <button
              type="button"
              onClick={() => setShowUrlInput(true)}
              className="text-[11px] font-bold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5" />
              Ou adicionar foto por URL externa
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 h-9 rounded-lg bg-white border border-slate-300 px-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
              <button
                type="button"
                onClick={handleAddManualUrl}
                className="h-9 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Adicionar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUrlInput(false);
                  setManualUrl("");
                }}
                className="h-9 px-2.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      )}

      {statusText && (
        <p className="text-xs font-bold text-[#D9410C] flex items-center gap-1.5">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          {statusText}
        </p>
      )}

      {lastSummary && (
        <p className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          {lastSummary}
        </p>
      )}

      {errorText && (
        <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
          {errorText}
        </p>
      )}
    </div>
  );
}
