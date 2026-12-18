"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import type { CategoriaLocalItem, LocalServico } from "@/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminCategoriasManagerProps {
  categorias: CategoriaLocalItem[];
  locais: LocalServico[];
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function AdminCategoriasManager({
  categorias,
  locais,
  onRefresh,
  onNotify,
}: AdminCategoriasManagerProps) {
  const [novoNome, setNovoNome] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNome, setEditNome] = useState("");
  const [editOrdem, setEditOrdem] = useState("0");
  const [busyId, setBusyId] = useState<string | null>(null);

  const usoPorCategoria = useMemo(() => {
    const counts = new Map<string, number>();
    for (const local of locais) {
      counts.set(local.categoria, (counts.get(local.categoria) ?? 0) + 1);
    }
    return counts;
  }, [locais]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const nomeLimpo = novoNome.trim();
    if (!nomeLimpo) return;

    setCreating(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const proximaOrdem =
        categorias.reduce((max, c) => Math.max(max, c.ordem), 0) + 1;

      const { error } = await supabase.from("categorias_locais").insert({
        nome: nomeLimpo,
        ordem: proximaOrdem,
        ativo: true,
      });

      if (error) {
        if (error.code === "23505") {
          throw new Error(`A categoria "${nomeLimpo}" já existe.`);
        }
        throw error;
      }

      setNovoNome("");
      await onRefresh();
      onNotify(
        "success",
        `Categoria "${nomeLimpo}" criada e já disponível no mapa e no cadastro!`
      );
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao criar categoria."
      );
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (cat: CategoriaLocalItem) => {
    setEditingId(cat.id);
    setEditNome(cat.nome);
    setEditOrdem(String(cat.ordem));
  };

  const handleSaveEdit = async (cat: CategoriaLocalItem) => {
    const nomeLimpo = editNome.trim();
    if (!nomeLimpo) {
      onNotify("error", "O nome da categoria não pode ficar vazio.");
      return;
    }

    setBusyId(cat.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase
        .from("categorias_locais")
        .update({
          nome: nomeLimpo,
          ordem: Number(editOrdem) || 0,
        })
        .eq("id", cat.id);

      if (error) {
        if (error.code === "23505") {
          throw new Error(`Já existe uma categoria chamada "${nomeLimpo}".`);
        }
        throw error;
      }

      setEditingId(null);
      await onRefresh();
      onNotify(
        "success",
        `Categoria atualizada para "${nomeLimpo}" (locais vinculados atualizados automaticamente).`
      );
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao atualizar categoria."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleAtivo = async (cat: CategoriaLocalItem) => {
    setBusyId(cat.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const proximo = !cat.ativo;
      const { error } = await supabase
        .from("categorias_locais")
        .update({ ativo: proximo })
        .eq("id", cat.id);
      if (error) throw error;
      await onRefresh();
      onNotify(
        "success",
        proximo
          ? `Categoria "${cat.nome}" exibida nos filtros do mapa.`
          : `Categoria "${cat.nome}" ocultada dos filtros do mapa.`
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

  const handleDelete = async (cat: CategoriaLocalItem) => {
    const emUso = usoPorCategoria.get(cat.nome) ?? 0;
    if (emUso > 0) {
      onNotify(
        "error",
        `Não é possível excluir "${cat.nome}" pois há ${emUso} ${
          emUso === 1 ? "local vinculado" : "locais vinculados"
        }. Renomeie a categoria ou troque a categoria desses locais primeiro.`
      );
      return;
    }

    if (
      !window.confirm(
        `Tem certeza que deseja excluir a categoria "${cat.nome}"?`
      )
    ) {
      return;
    }

    setBusyId(cat.id);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase
        .from("categorias_locais")
        .delete()
        .eq("id", cat.id);
      if (error) throw error;
      await onRefresh();
      onNotify("success", `Categoria "${cat.nome}" excluída.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erro ao excluir categoria."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black text-slate-950">
          Categorias de Estabelecimentos
        </h2>
        <p className="text-xs font-medium text-slate-600">
          Crie, renomeie, ordene ou oculte categorias. Todas as categorias ativas aparecem automaticamente no filtro do Mapa e no cadastro de empresas.
        </p>
      </div>

      {/* Formulário rápido de criação */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl bg-white border-2 border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Tag
            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            required
            value={novoNome}
            onChange={(e) => setNovoNome(e.target.value)}
            placeholder="Nome da nova categoria (ex: Bar & Balada, Hotel, Banheiro Químico...)"
            className="w-full h-11 rounded-xl bg-slate-50 border border-slate-300 pl-9 pr-3 text-sm font-medium text-slate-900 focus:outline-none focus:bg-white focus:border-[#FF5A1F]"
          />
        </div>
        <button
          type="submit"
          disabled={creating || !novoNome.trim()}
          className="h-11 px-5 rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] disabled:opacity-60 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition shrink-0"
        >
          {creating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4 stroke-[2.5]" />
          )}
          Criar Categoria
        </button>
      </form>

      {/* Lista de Categorias */}
      <div className="space-y-2.5">
        {categorias.map((cat) => {
          const isEditing = editingId === cat.id;
          const isBusy = busyId === cat.id;
          const totalLocais = usoPorCategoria.get(cat.nome) ?? 0;

          return (
            <div
              key={cat.id}
              className={`rounded-2xl bg-white border-2 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                cat.ativo
                  ? "border-slate-200"
                  : "border-dashed border-slate-300 opacity-75"
              }`}
            >
              {isEditing ? (
                <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <input
                    type="text"
                    value={editNome}
                    onChange={(e) => setEditNome(e.target.value)}
                    aria-label="Nome da categoria"
                    className="flex-1 h-10 rounded-xl border border-[#FF5A1F] px-3 text-sm font-bold text-slate-950 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-600 shrink-0">
                      Ordem:
                    </label>
                    <input
                      type="number"
                      value={editOrdem}
                      onChange={(e) => setEditOrdem(e.target.value)}
                      className="w-20 h-10 rounded-xl border border-slate-300 px-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#FF5A1F]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSaveEdit(cat)}
                      className="h-10 px-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      Salvar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="h-10 w-10 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                    <span className="h-9 w-9 rounded-xl bg-orange-50 border border-[#FF5A1F]/30 text-[#FF5A1F] flex items-center justify-center shrink-0">
                      <Tag className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-extrabold text-slate-950">
                          {cat.nome}
                        </h3>
                        <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                          {totalLocais}{" "}
                          {totalLocais === 1 ? "local" : "locais"}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">
                          Ordem #{cat.ordem}
                        </span>
                        {!cat.ativo && (
                          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-extrabold text-slate-700">
                            Oculta no filtro
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleAtivo(cat)}
                      className={`h-9 px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition ${
                        cat.ativo
                          ? "bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100"
                          : "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {cat.ativo ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Visível
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Oculta
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => startEdit(cat)}
                      className="h-9 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Renomear
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(cat)}
                      title={
                        totalLocais > 0
                          ? "Em uso por estabelecimentos cadastrados"
                          : "Excluir categoria"
                      }
                      className={`h-9 w-9 rounded-xl border flex items-center justify-center cursor-pointer transition ${
                        totalLocais > 0
                          ? "bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100"
                          : "bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
