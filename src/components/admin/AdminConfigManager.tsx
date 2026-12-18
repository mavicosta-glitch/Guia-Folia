"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Loader2, MessageCircle, Save } from "lucide-react";
import type { ConfiguracoesSite } from "@/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { buildWhatsAppUrl } from "@/lib/links";

interface AdminConfigManagerProps {
  config: ConfiguracoesSite;
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function AdminConfigManager({
  config,
  onRefresh,
  onNotify,
}: AdminConfigManagerProps) {
  const [form, setForm] = useState<ConfiguracoesSite>(config);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(config);
  }, [config]);

  const previewWhatsapp = buildWhatsAppUrl(
    form.anunciarWhatsappNumero,
    form.anunciarWhatsappMensagem
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const payload = {
        id: 1,
        nome_site: form.nomeSite.trim(),
        subtitulo_site: form.subtituloSite.trim(),
        badge_status: form.badgeStatus.trim(),
        exibir_badge_status: form.exibirBadgeStatus,
        anunciar_titulo: form.anunciarTitulo.trim(),
        anunciar_descricao: form.anunciarDescricao.trim(),
        anunciar_texto_botao: form.anunciarTextoBotao.trim(),
        anunciar_whatsapp_numero: form.anunciarWhatsappNumero.replace(/\D/g, ""),
        anunciar_whatsapp_mensagem: form.anunciarWhatsappMensagem.trim(),
        rodape_texto: form.rodapeTexto.trim(),
      };

      const { error } = await supabase
        .from("configuracoes_site")
        .upsert(payload, { onConflict: "id" });

      if (error) throw error;

      await onRefresh();
      onNotify("success", "Configurações do site salvas com sucesso!");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao salvar configurações."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-950">
          Configurações Gerais do Site
        </h2>
        <p className="text-xs font-medium text-slate-600">
          Personalize o nome do guia, cabeçalho, rodapé e o card comercial B2B (&ldquo;Anunciar no Guia&rdquo;).
        </p>
      </div>

      {/* Identidade Visual e Cabeçalho */}
      <div className="rounded-2xl bg-white border-2 border-slate-200 p-5 space-y-4 shadow-2xs">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
          Identidade &amp; Cabeçalho
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nome do Site / App *
            </label>
            <input
              type="text"
              required
              value={form.nomeSite}
              onChange={(e) => setForm({ ...form, nomeSite: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Subtítulo do Topo *
            </label>
            <input
              type="text"
              required
              value={form.subtituloSite}
              onChange={(e) =>
                setForm({ ...form, subtituloSite: e.target.value })
              }
              className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Texto do Selo de Status (ex: Ao vivo)
            </label>
            <input
              type="text"
              value={form.badgeStatus}
              onChange={(e) =>
                setForm({ ...form, badgeStatus: e.target.value })
              }
              className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>

          <label className="flex items-center gap-2.5 pt-4 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.exibirBadgeStatus}
              onChange={(e) =>
                setForm({ ...form, exibirBadgeStatus: e.target.checked })
              }
              className="h-4 w-4 accent-[#16A34A]"
            />
            <span className="text-sm font-bold text-slate-800">
              Exibir indicador &ldquo;Ao vivo&rdquo; no topo
            </span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Texto do Rodapé (Desktop)
          </label>
          <input
            type="text"
            value={form.rodapeTexto}
            onChange={(e) => setForm({ ...form, rodapeTexto: e.target.value })}
            className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
          />
        </div>
      </div>

      {/* Monetização B2B — Card Anunciar no Guia */}
      <div className="rounded-2xl bg-white border-2 border-[#EAB308]/80 p-5 space-y-4 shadow-2xs">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-950">
          Monetização B2B — Card &ldquo;Anunciar no Guia&rdquo; (Aba Serviços)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Título do Card *
            </label>
            <input
              type="text"
              required
              value={form.anunciarTitulo}
              onChange={(e) =>
                setForm({ ...form, anunciarTitulo: e.target.value })
              }
              className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Texto do Botão WhatsApp *
            </label>
            <input
              type="text"
              required
              value={form.anunciarTextoBotao}
              onChange={(e) =>
                setForm({ ...form, anunciarTextoBotao: e.target.value })
              }
              className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Chamada Comercial *
          </label>
          <textarea
            rows={2}
            required
            value={form.anunciarDescricao}
            onChange={(e) =>
              setForm({ ...form, anunciarDescricao: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              WhatsApp Comercial (55 + DDD + número) *
            </label>
            <input
              type="text"
              required
              value={form.anunciarWhatsappNumero}
              onChange={(e) =>
                setForm({ ...form, anunciarWhatsappNumero: e.target.value })
              }
              placeholder="5571999990000"
              className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mensagem pronta no WhatsApp *
            </label>
            <input
              type="text"
              required
              value={form.anunciarWhatsappMensagem}
              onChange={(e) =>
                setForm({ ...form, anunciarWhatsappMensagem: e.target.value })
              }
              className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>
        </div>

        {previewWhatsapp && (
          <div className="rounded-xl bg-green-50 border border-green-300 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <MessageCircle className="h-4 w-4 text-[#16A34A] shrink-0" />
              <span className="text-xs font-mono text-green-950 truncate">
                {previewWhatsapp}
              </span>
            </div>
            <a
              href={previewWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 text-xs font-extrabold text-[#16A34A] hover:underline inline-flex items-center gap-1"
            >
              Testar link
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="h-11 px-6 rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] disabled:opacity-60 text-white text-sm font-extrabold inline-flex items-center gap-2 shadow-xs cursor-pointer transition"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Salvar Configurações do Site
        </button>
      </div>
    </form>
  );
}
