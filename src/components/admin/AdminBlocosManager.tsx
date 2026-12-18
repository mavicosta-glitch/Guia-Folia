"use client";

import { useMemo, useState } from "react";
import {
  Clock,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Music,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  DATAS_CARNAVAL,
  type Bloco,
  type Circuito,
  type DiaCarnaval,
  type TipoBloco,
} from "@/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { normalizeText } from "@/lib/links";
import { AdminModal } from "./AdminModal";
import { AdminCoordPicker } from "./AdminCoordPicker";

const DIAS = DATAS_CARNAVAL;
const TIPOS: TipoBloco[] = ["Pipoca", "Bloco", "Camarote"];
const CIRCUITOS: Circuito[] = ["Barra-Ondina", "Campo Grande", "Pelourinho"];

interface BlocoFormState {
  nome: string;
  artista: string;
  dia: DiaCarnaval;
  horario: string;
  tipo: TipoBloco;
  circuito: Circuito;
  lat: string;
  lng: string;
  ordem: string;
  ativo: boolean;
}

const EMPTY_FORM: BlocoFormState = {
  nome: "",
  artista: "",
  dia: "29/01",
  horario: "17:00",
  tipo: "Pipoca",
  circuito: "Barra-Ondina",
  lat: "-13.0103",
  lng: "-38.5329",
  ordem: "0",
  ativo: true,
};

interface AdminBlocosManagerProps {
  blocos: Bloco[];
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function AdminBlocosManager({
  blocos,
  onRefresh,
  onNotify,
}: AdminBlocosManagerProps) {
  const [busca, setBusca] = useState("");
  const [filtroDia, setFiltroDia] = useState<"Todos" | DiaCarnaval>("Todos");
  const [filtroCircuito, setFiltroCircuito] = useState<"Todos" | Circuito>(
    "Todos"
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BlocoFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtrados = useMemo(() => {
    const termo = normalizeText(busca);
    return blocos.filter((b) => {
      if (filtroDia !== "Todos" && b.dia !== filtroDia) return false;
      if (filtroCircuito !== "Todos" && b.circuito !== filtroCircuito)
        return false;
      if (termo) {
        const alvo = normalizeText(`${b.nome} ${b.artista} ${b.circuito}`);
        if (!alvo.includes(termo)) return false;
      }
      return true;
    });
  }, [blocos, busca, filtroDia, filtroCircuito]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      ordem: String(blocos.length + 1),
    });
    setModalOpen(true);
  };

  const openEdit = (bloco: Bloco) => {
    setEditingId(bloco.id);
    setForm({
      nome: bloco.nome,
      artista: bloco.artista,
      dia: bloco.dia,
      horario: bloco.horario,
      tipo: bloco.tipo,
      circuito: bloco.circuito,
      lat: String(bloco.lat),
      lng: String(bloco.lng),
      ordem: String(bloco.ordem ?? 0),
      ativo: bloco.ativo ?? true,
    });
    setModalOpen(true);
  };

  const openDuplicate = (bloco: Bloco) => {
    setEditingId(null);
    setForm({
      nome: `${bloco.nome} (Cópia)`,
      artista: bloco.artista,
      dia: bloco.dia,
      horario: bloco.horario,
      tipo: bloco.tipo,
      circuito: bloco.circuito,
      lat: String(bloco.lat),
      lng: String(bloco.lng),
      ordem: String(blocos.length + 1),
      ativo: true,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const latNum = Number(form.lat.replace(",", "."));
    const lngNum = Number(form.lng.replace(",", "."));

    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
      onNotify("error", "Informe coordenadas numéricas válidas (Latitude e Longitude).");
      return;
    }

    setSaving(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const payload = {
        nome: form.nome.trim(),
        artista: form.artista.trim(),
        dia: form.dia,
        horario: form.horario.trim(),
        tipo: form.tipo,
        circuito: form.circuito,
        lat: latNum,
        lng: lngNum,
        ordem: Number(form.ordem) || 0,
        ativo: form.ativo,
      };

      const { error } = editingId
        ? await supabase.from("blocos").update(payload).eq("id", editingId)
        : await supabase.from("blocos").insert(payload);

      if (error) throw error;

      setModalOpen(false);
      await onRefresh();
      onNotify(
        "success",
        editingId
          ? "Atração atualizada com sucesso!"
          : "Nova atração adicionada à programação!"
      );
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao salvar atração."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAtivo = async (bloco: Bloco) => {
    setBusyId(bloco.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const proximo = !(bloco.ativo ?? true);
      const { error } = await supabase
        .from("blocos")
        .update({ ativo: proximo })
        .eq("id", bloco.id);
      if (error) throw error;
      await onRefresh();
      onNotify(
        "success",
        proximo ? `"${bloco.nome}" publicada no site.` : `"${bloco.nome}" ocultada do site.`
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

  const handleDelete = async (bloco: Bloco) => {
    if (
      !window.confirm(
        `Tem certeza que deseja excluir a atração "${bloco.nome}"? Esta ação não pode ser desfeita.`
      )
    ) {
      return;
    }

    setBusyId(bloco.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase
        .from("blocos")
        .delete()
        .eq("id", bloco.id);
      if (error) throw error;
      await onRefresh();
      onNotify("success", `Atração "${bloco.nome}" excluída.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao excluir atração."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Cabeçalho e Botão Novo */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-950">
            Atrações &amp; Programação
          </h2>
          <p className="text-xs font-medium text-slate-600">
            Gerencie pipocas gratuitas, blocos e camarotes dos circuitos de Salvador.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] text-white text-sm font-extrabold shadow-xs cursor-pointer transition shrink-0"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          Nova Atração
        </button>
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
            placeholder="Filtrar por bloco ou artista..."
            className="w-full h-10 rounded-xl bg-slate-50 border border-slate-300 pl-9 pr-3 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#FF5A1F]"
          />
        </div>
        <select
          value={filtroDia}
          onChange={(e) =>
            setFiltroDia(e.target.value as "Todos" | DiaCarnaval)
          }
          aria-label="Filtrar por data"
          className="h-10 rounded-xl bg-white border border-slate-300 px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#FF5A1F]"
        >
          <option value="Todos">Todas as datas</option>
          {DIAS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          value={filtroCircuito}
          onChange={(e) =>
            setFiltroCircuito(e.target.value as "Todos" | Circuito)
          }
          aria-label="Filtrar por circuito"
          className="h-10 rounded-xl bg-white border border-slate-300 px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#FF5A1F]"
        >
          <option value="Todos">Todos os circuitos</option>
          {CIRCUITOS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Lista de Atrações */}
      {filtrados.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
          <p className="text-sm font-bold text-slate-700">
            Nenhuma atração encontrada.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtrados.map((bloco) => {
            const ativo = bloco.ativo ?? true;
            const isBusy = busyId === bloco.id;

            return (
              <div
                key={bloco.id}
                className={`rounded-2xl bg-white border-2 p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                  ativo ? "border-slate-200" : "border-dashed border-slate-300 opacity-75"
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-800">
                      {bloco.tipo === "Pipoca" ? "Pipoca Gratuita" : bloco.tipo}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-[#FF5A1F]/30 px-2.5 py-0.5 text-[11px] font-extrabold text-[#D9410C]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {bloco.dia} • {bloco.horario}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" aria-hidden="true" />
                      {bloco.circuito}
                    </span>
                    {!ativo && (
                      <span className="inline-flex items-center rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-extrabold text-slate-700">
                        Oculto
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-extrabold text-slate-950 truncate">
                    {bloco.nome}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                    <Music className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {bloco.artista}
                    <span className="text-slate-300">•</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {bloco.lat}, {bloco.lng}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleAtivo(bloco)}
                    title={ativo ? "Ocultar do site" : "Publicar no site"}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition ${
                      ativo
                        ? "bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100"
                        : "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {ativo ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Visível
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        Oculto
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openDuplicate(bloco)}
                    title="Duplicar atração"
                    className="h-9 w-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEdit(bloco)}
                    title="Editar atração"
                    className="h-9 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Editar
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(bloco)}
                    title="Excluir atração"
                    className="h-9 w-9 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 flex items-center justify-center cursor-pointer transition"
                  >
                    {isBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Criar / Editar Atração */}
      <AdminModal
        open={modalOpen}
        title={editingId ? "Editar Atração" : "Nova Atração na Programação"}
        subtitle="Preencha os dados do bloco, pipoca ou camarote e escolha o ponto no mapa."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nome da Atração / Bloco *
              </label>
              <input
                type="text"
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                placeholder="Ex: Pipoca da Ivete"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Artista / Banda *
              </label>
              <input
                type="text"
                required
                value={form.artista}
                onChange={(e) => setForm({ ...form, artista: e.target.value })}
                placeholder="Ex: Ivete Sangalo"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Data *
              </label>
              <select
                value={form.dia}
                onChange={(e) =>
                  setForm({ ...form, dia: e.target.value as DiaCarnaval })
                }
                className="w-full h-10 rounded-lg border border-slate-300 px-2.5 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#FF5A1F]"
              >
                {DIAS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Horário *
              </label>
              <input
                type="text"
                required
                value={form.horario}
                onChange={(e) => setForm({ ...form, horario: e.target.value })}
                placeholder="17:00"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tipo *
              </label>
              <select
                value={form.tipo}
                onChange={(e) =>
                  setForm({ ...form, tipo: e.target.value as TipoBloco })
                }
                className="w-full h-10 rounded-lg border border-slate-300 px-2.5 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#FF5A1F]"
              >
                {TIPOS.map((t) => (
                  <option key={t} value={t}>
                    {t === "Pipoca" ? "Pipoca Gratuita" : t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ordem
              </label>
              <input
                type="number"
                value={form.ordem}
                onChange={(e) => setForm({ ...form, ordem: e.target.value })}
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Circuito *
              </label>
              <select
                value={form.circuito}
                onChange={(e) =>
                  setForm({ ...form, circuito: e.target.value as Circuito })
                }
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#FF5A1F]"
              >
                {CIRCUITOS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 pt-4 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.ativo}
                onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
                className="h-4 w-4 accent-[#FF5A1F] rounded"
              />
              <span className="text-sm font-bold text-slate-800">
                Publicar imediatamente no site
              </span>
            </label>
          </div>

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
              {editingId ? "Salvar Alterações" : "Criar Atração"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
