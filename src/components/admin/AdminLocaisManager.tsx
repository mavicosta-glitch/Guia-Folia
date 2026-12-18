"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Camera,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import type { CategoriaLocal, LocalServico } from "@/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { normalizeText } from "@/lib/links";
import { AdminModal } from "./AdminModal";
import { AdminCoordPicker } from "./AdminCoordPicker";
import { AdminFotosGalleryUpload } from "./AdminFotosGalleryUpload";

const CATEGORIAS: CategoriaLocal[] = [
  "Farmácia",
  "Customização",
  "Restaurante",
  "Posto Médico",
  "Táxi/Transfer",
  "Beleza Express",
];

interface LocalFormState {
  nome: string;
  categoria: CategoriaLocal;
  bairro: string;
  endereco: string;
  horario: string;
  whatsapp: string;
  isPatrocinado: boolean;
  fotos: string[];
  lat: string;
  lng: string;
  ativo: boolean;
}

const EMPTY_FORM: LocalFormState = {
  nome: "",
  categoria: "Restaurante",
  bairro: "Barra",
  endereco: "",
  horario: "09:00 às 22:00",
  whatsapp: "",
  isPatrocinado: false,
  fotos: [],
  lat: "-13.0076",
  lng: "-38.5294",
  ativo: true,
};

interface AdminLocaisManagerProps {
  locais: LocalServico[];
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function AdminLocaisManager({
  locais,
  onRefresh,
  onNotify,
}: AdminLocaisManagerProps) {
  const [busca, setBusca] = useState("");
  const [filtroCat, setFiltroCat] = useState<"Todas" | CategoriaLocal>("Todas");
  const [filtroTipo, setFiltroTipo] = useState<
    "todos" | "patrocinados" | "gratuitos"
  >("todos");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<LocalFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtrados = useMemo(() => {
    const termo = normalizeText(busca);
    return locais.filter((l) => {
      if (filtroCat !== "Todas" && l.categoria !== filtroCat) return false;
      if (filtroTipo === "patrocinados" && !l.isPatrocinado) return false;
      if (filtroTipo === "gratuitos" && l.isPatrocinado) return false;
      if (termo) {
        const alvo = normalizeText(`${l.nome} ${l.bairro} ${l.endereco} ${l.categoria}`);
        if (!alvo.includes(termo)) return false;
      }
      return true;
    });
  }, [locais, busca, filtroCat, filtroTipo]);

  const openCreate = (patrocinadoPadrao = false) => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, isPatrocinado: patrocinadoPadrao });
    setModalOpen(true);
  };

  const openEdit = (local: LocalServico) => {
    const fotosIniciais =
      local.fotos && local.fotos.length > 0
        ? local.fotos.slice(0, 5)
        : local.imagemUrl
          ? [local.imagemUrl]
          : [];

    setEditingId(local.id);
    setForm({
      nome: local.nome,
      categoria: local.categoria,
      bairro: local.bairro,
      endereco: local.endereco,
      horario: local.horario,
      whatsapp: local.whatsapp ?? "",
      isPatrocinado: local.isPatrocinado,
      fotos: fotosIniciais,
      lat: String(local.lat),
      lng: String(local.lng),
      ativo: local.ativo ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const latNum = Number(form.lat.replace(",", "."));
    const lngNum = Number(form.lng.replace(",", "."));

    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
      onNotify("error", "Informe coordenadas numéricas válidas.");
      return;
    }

    setSaving(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const fotosLimpas = form.fotos
        .map((url) => url.trim())
        .filter(Boolean)
        .slice(0, 5);

      const payload = {
        nome: form.nome.trim(),
        categoria: form.categoria,
        bairro: form.bairro.trim(),
        endereco: form.endereco.trim(),
        horario: form.horario.trim(),
        whatsapp: form.whatsapp.replace(/\D/g, ""),
        is_patrocinado: form.isPatrocinado,
        imagem_url: fotosLimpas[0] ?? "",
        fotos: fotosLimpas,
        lat: latNum,
        lng: lngNum,
        ativo: form.ativo,
      };

      const { error } = editingId
        ? await supabase.from("locais").update(payload).eq("id", editingId)
        : await supabase.from("locais").insert(payload);

      if (error) throw error;

      setModalOpen(false);
      await onRefresh();
      onNotify(
        "success",
        editingId
          ? "Local atualizado com sucesso!"
          : "Novo local cadastrado no mapa!"
      );
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao salvar local."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePatrocinado = async (local: LocalServico) => {
    setBusyId(local.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const proximo = !local.isPatrocinado;
      const { error } = await supabase
        .from("locais")
        .update({ is_patrocinado: proximo })
        .eq("id", local.id);
      if (error) throw error;
      await onRefresh();
      onNotify(
        "success",
        proximo
          ? `"${local.nome}" promovido para Destaque Patrocinado (pino dourado)!`
          : `"${local.nome}" alterado para listagem gratuita.`
      );
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao atualizar destaque."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleAtivo = async (local: LocalServico) => {
    setBusyId(local.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const proximo = !(local.ativo ?? true);
      const { error } = await supabase
        .from("locais")
        .update({ ativo: proximo })
        .eq("id", local.id);
      if (error) throw error;
      await onRefresh();
      onNotify(
        "success",
        proximo ? `"${local.nome}" visível no mapa.` : `"${local.nome}" ocultado.`
      );
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao alterar visibilidade."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (local: LocalServico) => {
    if (
      !window.confirm(
        `Tem certeza que deseja excluir o local "${local.nome}"?`
      )
    ) {
      return;
    }

    setBusyId(local.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase
        .from("locais")
        .delete()
        .eq("id", local.id);
      if (error) throw error;
      await onRefresh();
      onNotify("success", `Local "${local.nome}" excluído.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao excluir local."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-950">
            Locais, Serviços &amp; Anunciantes no Mapa
          </h2>
          <p className="text-xs font-medium text-slate-600">
            Cadastre farmácias, bares, customizações, postos médicos e destaque anunciantes com pino dourado.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => openCreate(true)}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-[#EAB308] hover:bg-amber-400 text-slate-950 text-sm font-extrabold shadow-xs cursor-pointer transition"
          >
            <Star className="h-4 w-4 fill-slate-950" aria-hidden="true" />
            Novo Patrocinado
          </button>
          <button
            type="button"
            onClick={() => openCreate(false)}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] text-white text-sm font-extrabold shadow-xs cursor-pointer transition"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            Novo Local
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-2xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar estabelecimento, bairro ou endereço..."
            className="w-full h-10 rounded-xl bg-slate-50 border border-slate-300 pl-9 pr-3 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#FF5A1F]"
          />
        </div>
        <select
          value={filtroCat}
          onChange={(e) =>
            setFiltroCat(e.target.value as "Todas" | CategoriaLocal)
          }
          aria-label="Filtrar por categoria"
          className="h-10 rounded-xl bg-white border border-slate-300 px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#FF5A1F]"
        >
          <option value="Todas">Todas as categorias</option>
          {CATEGORIAS.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={filtroTipo}
          onChange={(e) =>
            setFiltroTipo(
              e.target.value as "todos" | "patrocinados" | "gratuitos"
            )
          }
          aria-label="Filtrar por plano"
          className="h-10 rounded-xl bg-white border border-slate-300 px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#FF5A1F]"
        >
          <option value="todos">Todos os planos</option>
          <option value="patrocinados">Somente Patrocinados</option>
          <option value="gratuitos">Somente Gratuitos</option>
        </select>
      </div>

      {/* Lista */}
      {filtrados.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
          <p className="text-sm font-bold text-slate-700">
            Nenhum estabelecimento encontrado.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtrados.map((local) => {
            const ativo = local.ativo ?? true;
            const isBusy = busyId === local.id;

            return (
              <div
                key={local.id}
                className={`rounded-2xl bg-white border-2 p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                  !ativo
                    ? "border-dashed border-slate-300 opacity-75"
                    : local.isPatrocinado
                      ? "border-[#EAB308]"
                      : "border-slate-200"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  {local.imagemUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={local.imagemUrl}
                      alt={local.nome}
                      className="h-12 w-12 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : null}

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {local.isPatrocinado && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-[#EAB308] px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950">
                          <BadgeCheck className="h-3.5 w-3.5 text-[#CA8A04]" />
                          Destaque Verificado
                        </span>
                      )}
                      <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
                        {local.categoria}
                      </span>
                      {local.whatsapp && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 border border-green-300 px-2 py-0.5 text-[11px] font-bold text-green-900">
                          <MessageCircle className="h-3 w-3" />
                          WhatsApp
                        </span>
                      )}
                      {local.fotos && local.fotos.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-[#FF5A1F]/40 px-2 py-0.5 text-[11px] font-bold text-[#D9410C]">
                          <Camera className="h-3 w-3" />
                          {local.fotos.length}{" "}
                          {local.fotos.length === 1 ? "foto" : "fotos"}
                        </span>
                      )}
                      {!ativo && (
                        <span className="inline-flex items-center rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-extrabold text-slate-700">
                          Oculto
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-extrabold text-slate-950 truncate">
                      {local.nome}
                    </h3>

                    <p className="text-xs font-medium text-slate-600 flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
                        <strong>{local.bairro}</strong> — {local.endereco}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {local.horario}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleTogglePatrocinado(local)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition ${
                      local.isPatrocinado
                        ? "bg-amber-100 border-[#EAB308] text-amber-950 hover:bg-amber-200"
                        : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        local.isPatrocinado ? "fill-[#CA8A04] text-[#CA8A04]" : ""
                      }`}
                    />
                    {local.isPatrocinado ? "Patrocinado" : "Gratuito"}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleAtivo(local)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition ${
                      ativo
                        ? "bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100"
                        : "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {ativo ? (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Visível
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Oculto
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEdit(local)}
                    className="h-9 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Editar
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(local)}
                    className="h-9 w-9 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 flex items-center justify-center cursor-pointer transition"
                  >
                    {isBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Criar / Editar Local */}
      <AdminModal
        open={modalOpen}
        title={
          editingId ? "Editar Local / Anunciante" : "Novo Local / Anunciante"
        }
        subtitle="Estabelecimentos patrocinados ganham pino dourado no mapa e destaque exclusivo na aba Serviços."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nome do Estabelecimento *
              </label>
              <input
                type="text"
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                placeholder="Ex: Ateliê Axé Customizações"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Categoria *
              </label>
              <select
                value={form.categoria}
                onChange={(e) =>
                  setForm({
                    ...form,
                    categoria: e.target.value as CategoriaLocal,
                  })
                }
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#FF5A1F]"
              >
                {CATEGORIAS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bairro *
              </label>
              <input
                type="text"
                required
                value={form.bairro}
                onChange={(e) => setForm({ ...form, bairro: e.target.value })}
                placeholder="Ex: Barra, Ondina..."
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Endereço Completo *
              </label>
              <input
                type="text"
                required
                value={form.endereco}
                onChange={(e) => setForm({ ...form, endereco: e.target.value })}
                placeholder="Ex: Rua Marquês de Caravelas, 118 - Barra"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Horário de Funcionamento *
              </label>
              <input
                type="text"
                required
                value={form.horario}
                onChange={(e) => setForm({ ...form, horario: e.target.value })}
                placeholder="Ex: 24 horas ou 09:00 às 22:00"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                WhatsApp (opcional — 55 + DDD + número)
              </label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="5571999990000"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-amber-50/70 border border-[#EAB308]/60 p-3">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.isPatrocinado}
                onChange={(e) =>
                  setForm({ ...form, isPatrocinado: e.target.checked })
                }
                className="h-4 w-4 mt-0.5 accent-[#EAB308]"
              />
              <span>
                <strong className="block text-sm font-extrabold text-slate-950">
                  Destaque Patrocinado
                </strong>
                <span className="text-xs text-slate-700">
                  Pino dourado com estrela no mapa + selo Verificado na aba Serviços.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.ativo}
                onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
                className="h-4 w-4 mt-0.5 accent-[#FF5A1F]"
              />
              <span>
                <strong className="block text-sm font-extrabold text-slate-950">
                  Visível no site
                </strong>
                <span className="text-xs text-slate-700">
                  Desmarque para pausar sem perder o cadastro.
                </span>
              </span>
            </label>
          </div>

          <AdminFotosGalleryUpload
            fotos={form.fotos}
            onChange={(fotos) => setForm((prev) => ({ ...prev, fotos }))}
          />

          <AdminCoordPicker
            lat={form.lat}
            lng={form.lng}
            onChangeLat={(lat) => setForm((prev) => ({ ...prev, lat }))}
            onChangeLng={(lng) => setForm((prev) => ({ ...prev, lng }))}
          />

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
              {editingId ? "Salvar Local" : "Cadastrar Local"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
