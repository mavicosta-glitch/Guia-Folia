"use client";

import { useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { compressImageFile, formatBytes } from "@/lib/imageCompression";

interface AdminImageUploadProps {
  label?: string;
  value: string;
  folder: "locais" | "anuncios";
  onChange: (url: string) => void;
}

export function AdminImageUpload({
  label = "Imagem / Logo (opcional)",
  value,
  folder,
  onChange,
}: AdminImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [compressionInfo, setCompressionInfo] = useState<string | null>(null);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setCompressionInfo(null);

    if (!file.type.startsWith("image/")) {
      setUploadError("Selecione um arquivo de imagem válido (PNG, JPG ou WebP).");
      return;
    }

    setUploading(true);
    try {
      const result = await compressImageFile(file, {
        maxDimension: 1000,
        targetMaxBytes: 150 * 1024,
      });

      const supabase = getSupabaseBrowserClient();
      const ext = result.mimeType === "image/webp" ? "webp" : "jpg";
      const fileName = `${folder}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error } = await supabase.storage
        .from("midia")
        .upload(fileName, result.file, {
          cacheControl: "31536000",
          contentType: result.mimeType,
          upsert: false,
        });

      if (error) {
        throw error;
      }

      const { data } = supabase.storage.from("midia").getPublicUrl(fileName);
      onChange(data.publicUrl);
      setCompressionInfo(
        `Comprimida: ${formatBytes(result.originalBytes)} → ${formatBytes(
          result.compressedBytes
        )} (-${result.savingsPercent}%)`
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Falha ao enviar imagem para o bucket 'midia'.";
      setUploadError(
        `${message} (Você também pode colar a URL da imagem diretamente abaixo.)`
      );
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-slate-700">{label}</label>

      <div className="flex items-center gap-2">
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... ou envie um arquivo ao lado"
          className="flex-1 h-10 rounded-lg bg-white border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
        />

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="shrink-0 h-10 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
          )}
          {uploading ? "Comprimindo..." : "Enviar"}
        </button>

        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setCompressionInfo(null);
            }}
            aria-label="Remover imagem"
            className="shrink-0 h-10 w-10 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 flex items-center justify-center cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {compressionInfo && (
        <p className="text-xs font-bold text-emerald-700 flex items-center gap-1">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          {compressionInfo}
        </p>
      )}

      {uploadError && (
        <p className="text-xs font-semibold text-red-700">{uploadError}</p>
      )}

      {value && (
        <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-50 border border-slate-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Prévia"
            className="h-12 w-12 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
          />
          <p className="text-xs text-slate-600 truncate">{value}</p>
        </div>
      )}
    </div>
  );
}
