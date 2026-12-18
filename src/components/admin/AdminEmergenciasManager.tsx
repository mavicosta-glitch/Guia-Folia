"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  Flame,
  HeartPulse,
  Loader2,
  Pencil,
  PhoneCall,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import type {
  ContatoEmergencia,
  CorEmergencia,
  IconeEmergencia,
} from "@/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { AdminModal } from "./AdminModal";

const ICONE_MAP: Record<IconeEmergencia, typeof PhoneCall> = {
  heart: HeartPulse,
  shield: ShieldAlert,
  flame: Flame,
  phone: PhoneCall,
};

const COR_BADGE: Record<CorEmergencia, string> = {
  vermelho: "bg-red-600 text-white",
  escuro: "bg-slate-900 text-white",
  laranja: "bg-[#FF5A1F] text-white",
  azul: "bg-blue-600 text-white",
};

interface EmergenciaFormState {
  titulo: string;
  subtitulo: string;
  numero: string;
  icone: IconeEmergencia;
  cor: CorEmergencia;
  ordem: string;
  ativo: boolean;
}

const EMPTY_FORM: EmergenciaFormState = {
  titulo: "",
  subtitulo: "",
  numero: "",
  icone: "phone",
  cor: "vermelho",
  ordem: "1",
  ativo: true,
};

interface AdminEmergenciasManagerProps {
  emergencias: ContatoEmergencia[];
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function AdminEmergenciasManager({
  emergencias,
  onRefresh,
  onNotify,
}: AdminEmergenciasManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EmergenciaFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, ordem: String(emergencias.length + 1) });
    setModalOpen(true);
  };

  const openEdit = (item: ContatoEmergencia) => {
    setEditingId(item.id);
    setForm({
      titulo: item.titulo,
      subtitulo: item.subtitulo,
      numero: item.numero,
      icone: item.icone,
      cor: item.cor,
      ordem: String(item.ordem ?? 0),
      ativo: item.ativo,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const payload = {
        titulo: form.titulo.trim(),
        subtitulo: form.subtitulo.trim(),
        numero: form.numero.trim(),
        icone: form.icone,
        cor: form.cor,
        ordem: Number(form.ordem) || 0,
        ativo: form.ativo,
      };

      const { error } = editingId
        ? await supabase
            .from("emergencias")
            .update(payload)
            .eq("id", editingId)
        : await supabase.from("emergencias").insert(payload);

      if (error) throw error;

      setModalOpen(false);
      await onRefresh();
      onNotify(
        "success",
        editingId
          ? "Contato de emergência atualizado!"
          : "Novo contato de emergência adicionado!"
      );
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao salvar contato."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAtivo = async (item: ContatoEmergencia) => {
    setBusyId(item.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const proximo = !item.ativo;
      const { error } = await supabase
        .from("emergencias")
        .update({ ativo: proximo })
        .eq("id", item.id);
      if (error) throw error;
      await onRefresh();
      onNotify(
        "success",
        proximo ? `"${item.titulo}" ativado.` : `"${item.titulo}" ocultado.`
      );
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao atualizar status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: ContatoEmergencia) => {
    if (!window.confirm(`Excluir o contato "${item.titulo} (${item.numero})"?`))
      return;
    setBusyId(item.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase
        .from("emergencias")
        .delete()
        .eq("id", item.id);
      if (error) throw error;
      await onRefresh();
      onNotify("success", `Contato "${item.titulo}" excluído.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao excluir contato."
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
            Emergência &amp; Utilidade Pública
          </h2>
          <p className="text-xs font-medium text-slate-600">
            Gerencie os botões de discagem rápida (tel:) exibidos na aba Serviços.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] text-white text-sm font-extrabold shadow-xs cursor-pointer transition shrink-0"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Novo Telefone
        </button>
      </div>

      <div className="space-y-2.5">
        {emergencias.map((item) => {
          const Icon = ICONE_MAP[item.icone] ?? PhoneCall;
          const isBusy = busyId === item.id;
          return (
            <div
              key={item.id}
              className={`rounded-2xl bg-white border-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs ${
                item.ativo
                  ? "border-slate-200"
                  : "border-dashed border-slate-300 opacity-75"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                    COR_BADGE[item.cor] ?? COR_BADGE.vermelho
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-extrabold text-slate-950">
                      {item.titulo}
                    </h3>
                    <span className="rounded-lg bg-slate-100 border border-slate-200 px-2 py-0.5 text-sm font-black text-slate-900">
                      {item.numero}
                    </span>
                    <span className="text-xs font-bold text-slate-400">
                      Ordem #{item.ordem}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-600 truncate">
                    {item.subtitulo}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleToggleAtivo(item)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                    item.ativo
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : "bg-slate-100 border-slate-300 text-slate-700"
                  }`}
                >
                  {item.ativo ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      Ativo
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
                  onClick={() => openEdit(item)}
                  className="h-9 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDelete(item)}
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
          );
        })}
      </div>

      <AdminModal
        open={modalOpen}
        title={
          editingId
            ? "Editar Telefone de Emergência"
            : "Novo Telefone de Emergência / Utilidade"
        }
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Título *
              </label>
              <input
                type="text"
                required
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                placeholder="Ex: Guarda Civil Municipal"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Número para discagem *
              </label>
              <input
                type="text"
                required
                value={form.numero}
                onChange={(e) => setForm({ ...form, numero: e.target.value })}
                placeholder="Ex: 153 ou 192"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Subtítulo / Descrição *
            </label>
            <input
              type="text"
              required
              value={form.subtitulo}
              onChange={(e) => setForm({ ...form, subtitulo: e.target.value })}
              placeholder="Ex: Apoio e segurança nos circuitos"
              className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ícone
              </label>
              <select
                value={form.icone}
                onChange={(e) =>
                  setForm({ ...form, icone: e.target.value as IconeEmergencia })
                }
                className="w-full h-10 rounded-lg border border-slate-300 px-2.5 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#FF5A1F]"
              >
                <option value="heart">Saúde (Coração)</option>
                <option value="shield">Segurança (Escudo)</option>
                <option value="flame">Resgate (Chama)</option>
                <option value="phone">Telefone Geral</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cor
              </label>
              <select
                value={form.cor}
                onChange={(e) =>
                  setForm({ ...form, cor: e.target.value as CorEmergencia })
                }
                className="w-full h-10 rounded-lg border border-slate-300 px-2.5 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#FF5A1F]"
              >
                <option value="vermelho">Vermelho</option>
                <option value="escuro">Preto / Grafite</option>
                <option value="laranja">Laranja</option>
                <option value="azul">Azul</option>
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

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.ativo}
              onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
              className="h-4 w-4 accent-[#FF5A1F]"
            />
            <span className="text-sm font-bold text-slate-800">
              Exibir na aba Serviços
            </span>
          </label>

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
              {editingId ? "Salvar Alterações" : "Adicionar Contato"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
