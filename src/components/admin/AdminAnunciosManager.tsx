"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  Loader2,
  Megaphone,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { AnuncioBanner, CorAnuncio, PosicaoAnuncio } from "@/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { AnuncioBannerCard } from "@/components/AnuncioBannerCard";
import { AdminModal } from "./AdminModal";
import { AdminImageUpload } from "./AdminImageUpload";

interface AnuncioFormState {
  posicao: PosicaoAnuncio;
  selo: string;
  marca: string;
  descricao: string;
  textoBotao: string;
  url: string;
  imagemUrl: string;
  corDestaque: CorAnuncio;
  ordem: string;
  ativo: boolean;
}

const EMPTY_FORM: AnuncioFormState = {
  posicao: "topo_programacao",
  selo: "Oferecimento",
  marca: "",
  descricao: "",
  textoBotao: "Conhecer",
  url: "https://",
  imagemUrl: "",
  corDestaque: "dourado",
  ordem: "1",
  ativo: true,
};

const POSICAO_LABEL: Record<PosicaoAnuncio, string> = {
  topo_programacao: "Topo da Programação (Patrocínio Master)",
  servicos_banner: "Aba Serviços (Banner Promocional)",
};

interface AdminAnunciosManagerProps {
  anuncios: AnuncioBanner[];
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function AdminAnunciosManager({
  anuncios,
  onRefresh,
  onNotify,
}: AdminAnunciosManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AnuncioFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, ordem: String(anuncios.length + 1) });
    setModalOpen(true);
  };

  const openEdit = (anuncio: AnuncioBanner) => {
    setEditingId(anuncio.id);
    setForm({
      posicao: anuncio.posicao,
      selo: anuncio.selo,
      marca: anuncio.marca,
      descricao: anuncio.descricao,
      textoBotao: anuncio.textoBotao,
      url: anuncio.url,
      imagemUrl: anuncio.imagemUrl ?? "",
      corDestaque: anuncio.corDestaque,
      ordem: String(anuncio.ordem ?? 0),
      ativo: anuncio.ativo,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const payload = {
        posicao: form.posicao,
        selo: form.selo.trim() || "Oferecimento",
        marca: form.marca.trim(),
        descricao: form.descricao.trim(),
        texto_botao: form.textoBotao.trim() || "Saiba mais",
        url: form.url.trim(),
        imagem_url: form.imagemUrl.trim(),
        cor_destaque: form.corDestaque,
        ordem: Number(form.ordem) || 0,
        ativo: form.ativo,
      };

      const { error } = editingId
        ? await supabase.from("anuncios").update(payload).eq("id", editingId)
        : await supabase.from("anuncios").insert(payload);

      if (error) throw error;

      setModalOpen(false);
      await onRefresh();
      onNotify(
        "success",
        editingId
          ? "Anúncio atualizado com sucesso!"
          : "Novo anúncio publicado!"
      );
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao salvar anúncio."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAtivo = async (anuncio: AnuncioBanner) => {
    setBusyId(anuncio.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const proximo = !anuncio.ativo;
      const { error } = await supabase
        .from("anuncios")
        .update({ ativo: proximo })
        .eq("id", anuncio.id);
      if (error) throw error;
      await onRefresh();
      onNotify(
        "success",
        proximo
          ? `Banner "${anuncio.marca}" ativado.`
          : `Banner "${anuncio.marca}" pausado.`
      );
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao alterar status do anúncio."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (anuncio: AnuncioBanner) => {
    if (
      !window.confirm(
        `Tem certeza que deseja excluir o anúncio "${anuncio.marca}"?`
      )
    ) {
      return;
    }

    setBusyId(anuncio.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase
        .from("anuncios")
        .delete()
        .eq("id", anuncio.id);
      if (error) throw error;
      await onRefresh();
      onNotify("success", `Anúncio "${anuncio.marca}" excluído.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao excluir anúncio."
      );
    } finally {
      setBusyId(null);
    }
  };

  const previewBanner: AnuncioBanner = {
    id: "preview",
    posicao: form.posicao,
    selo: form.selo || "Oferecimento",
    marca: form.marca || "Nome da Marca Patrocinadora",
    descricao:
      form.descricao || "Texto curto chamativo exibido no banner do site.",
    textoBotao: form.textoBotao || "Conhecer",
    url: form.url || "#",
    imagemUrl: form.imagemUrl,
    corDestaque: form.corDestaque,
    ativo: form.ativo,
    ordem: Number(form.ordem) || 0,
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-950">
            Anúncios &amp; Patrocínio Master
          </h2>
          <p className="text-xs font-medium text-slate-600">
            Crie e controle banners de patrocinadores exibidos no topo da Programação e na aba Serviços.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] text-white text-sm font-extrabold shadow-xs cursor-pointer transition shrink-0"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Novo Anúncio / Banner
        </button>
      </div>

      {anuncios.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2">
          <Megaphone className="h-8 w-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-700">
            Nenhum banner patrocinado cadastrado.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {anuncios.map((anuncio) => {
            const isBusy = busyId === anuncio.id;
            return (
              <div
                key={anuncio.id}
                className={`rounded-2xl bg-white border-2 p-4 space-y-3 shadow-2xs ${
                  anuncio.ativo
                    ? "border-slate-200"
                    : "border-dashed border-slate-300 opacity-75"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center rounded-full bg-slate-900 text-white px-2.5 py-0.5 text-[11px] font-bold">
                      {POSICAO_LABEL[anuncio.posicao]}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Ordem #{anuncio.ordem}
                    </span>
                    {!anuncio.ativo && (
                      <span className="inline-flex items-center rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-extrabold text-slate-700">
                        Pausado
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleAtivo(anuncio)}
                      className={`h-9 px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition ${
                        anuncio.ativo
                          ? "bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100"
                          : "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {anuncio.ativo ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Ativo
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Pausado
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEdit(anuncio)}
                      className="h-9 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(anuncio)}
                      className="h-9 w-9 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 flex items-center justify-center cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Prévia real do banner */}
                <AnuncioBannerCard anuncio={anuncio} />
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Criar / Editar Banner */}
      <AdminModal
        open={modalOpen}
        title={editingId ? "Editar Anúncio / Banner" : "Criar Novo Anúncio"}
        subtitle="Veja abaixo a prévia em tempo real de como o banner aparecerá para os foliões."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Prévia ao vivo */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Prévia ao vivo
            </span>
            <AnuncioBannerCard anuncio={previewBanner} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Onde exibir no site *
              </label>
              <select
                value={form.posicao}
                onChange={(e) =>
                  setForm({
                    ...form,
                    posicao: e.target.value as PosicaoAnuncio,
                  })
                }
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#FF5A1F]"
              >
                <option value="topo_programacao">
                  Topo da Programação (Patrocínio Master)
                </option>
                <option value="servicos_banner">
                  Aba Serviços (Banner Promocional)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tema visual do banner *
              </label>
              <select
                value={form.corDestaque}
                onChange={(e) =>
                  setForm({
                    ...form,
                    corDestaque: e.target.value as CorAnuncio,
                  })
                }
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#FF5A1F]"
              >
                <option value="dourado">Dourado Patrocínio (#EAB308)</option>
                <option value="laranja">Laranja Carnaval (#FF5A1F)</option>
                <option value="escuro">Preto + Dourado Premium</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Selo / Etiqueta *
              </label>
              <input
                type="text"
                required
                value={form.selo}
                onChange={(e) => setForm({ ...form, selo: e.target.value })}
                placeholder="Ex: Oferecimento, Patrocínio Master"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nome da Marca / Anunciante *
              </label>
              <input
                type="text"
                required
                value={form.marca}
                onChange={(e) => setForm({ ...form, marca: e.target.value })}
                placeholder="Ex: Cerveja Sol da Bahia"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Descrição / Chamada curta *
            </label>
            <input
              type="text"
              required
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              placeholder="Ex: 5G nos circuitos para você curtir e compartilhar tudo."
              className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Texto do Botão *
              </label>
              <input
                type="text"
                required
                value={form.textoBotao}
                onChange={(e) =>
                  setForm({ ...form, textoBotao: e.target.value })
                }
                placeholder="Conhecer"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Link de Destino (Site, Instagram ou WhatsApp wa.me) *
              </label>
              <input
                type="url"
                required
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://..."
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
          </div>

          <AdminImageUpload
            label="Logo / Miniatura do Anunciante (opcional)"
            value={form.imagemUrl}
            folder="anuncios"
            onChange={(imagemUrl) => setForm((prev) => ({ ...prev, imagemUrl }))}
          />

          <div className="grid grid-cols-2 gap-3.5 items-center">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ordem de exibição
              </label>
              <input
                type="number"
                value={form.ordem}
                onChange={(e) => setForm({ ...form, ordem: e.target.value })}
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>

            <label className="flex items-center gap-2.5 pt-4 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.ativo}
                onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
                className="h-4 w-4 accent-[#FF5A1F]"
              />
              <span className="text-sm font-bold text-slate-800">
                Anúncio ativo no site
              </span>
            </label>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-10 px-4 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-5 rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] disabled:opacity-60 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? "Salvar Anúncio" : "Publicar Anúncio"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
