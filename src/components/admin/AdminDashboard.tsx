"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  PhoneCall,
  RefreshCw,
  Settings,
  Star,
  Sun,
  Tag,
} from "lucide-react";
import type {
  AnuncioBanner,
  Bloco,
  CategoriaLocalItem,
  ConfiguracoesSite,
  ContatoEmergencia,
  LocalServico,
} from "@/types";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  mapAnuncioRow,
  mapBlocoRow,
  mapCategoriaLocalRow,
  mapConfigRow,
  mapEmergenciaRow,
  mapLocalRow,
  type AnuncioRow,
  type BlocoRow,
  type CategoriaLocalRow,
  type ConfigRow,
  type EmergenciaRow,
  type LocalRow,
} from "@/lib/supabase/mappers";
import {
  DEFAULT_CATEGORIAS_LOCAIS,
  DEFAULT_CONFIG,
} from "@/lib/supabase/defaults";
import { AdminBlocosManager } from "./AdminBlocosManager";
import { AdminLocaisManager } from "./AdminLocaisManager";
import { AdminCategoriasManager } from "./AdminCategoriasManager";
import { AdminAnunciosManager } from "./AdminAnunciosManager";
import { AdminEmergenciasManager } from "./AdminEmergenciasManager";
import { AdminConfigManager } from "./AdminConfigManager";

type AdminSection =
  | "resumo"
  | "blocos"
  | "locais"
  | "categorias"
  | "anuncios"
  | "emergencias"
  | "config";

interface ToastMessage {
  type: "success" | "error";
  text: string;
}

export function AdminDashboard() {
  const configured = isSupabaseConfigured();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin data state
  const [section, setSection] = useState<AdminSection>("resumo");
  const [loadingData, setLoadingData] = useState(false);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [blocos, setBlocos] = useState<Bloco[]>([]);
  const [locais, setLocais] = useState<LocalServico[]>([]);
  const [categorias, setCategorias] = useState<CategoriaLocalItem[]>(
    DEFAULT_CATEGORIAS_LOCAIS
  );
  const [anuncios, setAnuncios] = useState<AnuncioBanner[]>([]);
  const [emergencias, setEmergencias] = useState<ContatoEmergencia[]>([]);
  const [config, setConfig] = useState<ConfiguracoesSite>(DEFAULT_CONFIG);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 4500);
  }, []);

  const loadAllData = useCallback(async () => {
    if (!configured) return;
    setLoadingData(true);
    setSchemaError(null);
    try {
      const supabase = getSupabaseBrowserClient();
      const [
        blocosRes,
        locaisRes,
        categoriasRes,
        anunciosRes,
        emergenciasRes,
        configRes,
      ] = await Promise.all([
        supabase
          .from("blocos")
          .select("*")
          .order("ordem", { ascending: true })
          .order("horario", { ascending: true }),
        supabase
          .from("locais")
          .select("*")
          .order("is_patrocinado", { ascending: false })
          .order("nome", { ascending: true }),
        supabase
          .from("categorias_locais")
          .select("*")
          .order("ordem", { ascending: true })
          .order("nome", { ascending: true }),
        supabase
          .from("anuncios")
          .select("*")
          .order("ordem", { ascending: true })
          .order("created_at", { ascending: false }),
        supabase
          .from("emergencias")
          .select("*")
          .order("ordem", { ascending: true }),
        supabase
          .from("configuracoes_site")
          .select("*")
          .eq("id", 1)
          .maybeSingle(),
      ]);

      const firstError =
        blocosRes.error ||
        locaisRes.error ||
        categoriasRes.error ||
        anunciosRes.error ||
        emergenciasRes.error ||
        configRes.error;

      if (firstError) {
        setSchemaError(firstError.message);
        return;
      }

      setBlocos(((blocosRes.data ?? []) as BlocoRow[]).map(mapBlocoRow));
      setLocais(((locaisRes.data ?? []) as LocalRow[]).map(mapLocalRow));
      setCategorias(
        ((categoriasRes.data ?? []) as CategoriaLocalRow[]).map(
          mapCategoriaLocalRow
        )
      );
      setAnuncios(
        ((anunciosRes.data ?? []) as AnuncioRow[]).map(mapAnuncioRow)
      );
      setEmergencias(
        ((emergenciasRes.data ?? []) as EmergenciaRow[]).map(mapEmergenciaRow)
      );
      setConfig(
        configRes.data
          ? mapConfigRow(configRes.data as ConfigRow)
          : DEFAULT_CONFIG
      );
    } catch (err) {
      setSchemaError(
        err instanceof Error
          ? err.message
          : "Erro ao carregar dados do Supabase."
      );
    } finally {
      setLoadingData(false);
    }
  }, [configured]);

  // Verifica sessão atual e escuta mudanças de autenticação
  useEffect(() => {
    if (!configured) {
      setCheckingAuth(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();

    supabase.auth
      .getSession()
      .then(({ data }) => {
        setUser(data.session?.user ?? null);
        setCheckingAuth(false);
      })
      .catch(() => {
        setCheckingAuth(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [configured]);

  useEffect(() => {
    if (user) {
      void loadAllData();
    }
  }, [user, loadAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      setPassword("");
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : "Não foi possível entrar. Verifique e-mail e senha."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUser(null);
  };

  if (!configured) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl bg-white border-2 border-red-300 p-6 space-y-3 shadow-md">
          <h1 className="text-xl font-black text-slate-950">
            Supabase não configurado
          </h1>
          <p className="text-sm text-slate-700">
            Configure <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
            e{" "}
            <code className="font-mono">
              NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
            </code>{" "}
            no arquivo <code className="font-mono">.env.local</code> e reinicie o
            servidor.
          </p>
        </div>
      </div>
    );
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="h-8 w-8 text-[#FF5A1F] animate-spin" />
        <p className="text-sm font-bold text-slate-700">
          Verificando sessão administrativa...
        </p>
      </div>
    );
  }

  // Tela de Login Segura (Supabase Auth)
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-4">
          <div className="rounded-2xl bg-white border-2 border-slate-200 p-6 sm:p-7 shadow-lg space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-[#FF5A1F] text-white flex items-center justify-center shadow-xs">
                <Sun className="h-6 w-6 stroke-[2.4]" />
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-950 leading-none">
                  Painel Admin <span className="text-[#FF5A1F]">Guia Folia</span>
                </h1>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  Acesso restrito para gestão do Carnaval de Salvador
                </p>
              </div>
            </div>

            {authError && (
              <div className="rounded-xl bg-red-50 border border-red-300 px-3.5 py-2.5 text-xs font-bold text-red-800">
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  E-mail do Administrador
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@dominio.com"
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-base text-slate-950 focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Senha
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-base text-slate-950 focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/20"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-11 rounded-xl bg-[#FF5A1F] hover:bg-[#E54810] disabled:opacity-60 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition"
              >
                {authLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                Entrar no Painel Admin
              </button>
            </form>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 space-y-1">
              <p className="font-extrabold text-slate-900">
                Primeiro acesso?
              </p>
              <p>
                No painel do Supabase, acesse{" "}
                <strong>Authentication → Users → Add user → Create new user</strong>{" "}
                (marque <em>Auto Confirm User</em>) e entre com o e-mail e senha criados.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/"
              className="text-xs font-bold text-slate-600 hover:text-slate-950 inline-flex items-center gap-1"
            >
              ← Voltar para o site Guia Folia BA
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const blocosAtivos = blocos.filter((b) => b.ativo ?? true).length;
  const locaisPatrocinados = locais.filter((l) => l.isPatrocinado).length;
  const anunciosAtivos = anuncios.filter((a) => a.ativo).length;

  const MENU: {
    id: AdminSection;
    label: string;
    Icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { id: "resumo", label: "Visão Geral", Icon: LayoutDashboard },
    {
      id: "blocos",
      label: "Atrações (Blocos)",
      Icon: CalendarDays,
      count: blocos.length,
    },
    {
      id: "locais",
      label: "Locais & Mapa",
      Icon: MapPin,
      count: locais.length,
    },
    {
      id: "categorias",
      label: "Categorias",
      Icon: Tag,
      count: categorias.length,
    },
    {
      id: "anuncios",
      label: "Anúncios & Banners",
      Icon: Megaphone,
      count: anuncios.length,
    },
    {
      id: "emergencias",
      label: "Emergência",
      Icon: PhoneCall,
      count: emergencias.length,
    },
    { id: "config", label: "Configurações", Icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Barra Superior Admin */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-[#FF5A1F] text-white flex items-center justify-center shrink-0">
              <Sun className="h-5 w-5 stroke-[2.4]" />
            </div>
            <div className="min-w-0">
              <span className="block text-base sm:text-lg font-black text-slate-950 leading-none truncate">
                Admin • Guia Folia <span className="text-[#FF5A1F]">BA</span>
              </span>
              <span className="block text-[11px] font-semibold text-slate-500 truncate mt-0.5">
                {user.email}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadAllData()}
              disabled={loadingData}
              title="Recarregar dados do Supabase"
              className="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Atualizar</span>
            </button>

            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <span>Ver Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="h-9 px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast flutuante */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[1600] max-w-sm">
          <div
            className={`rounded-xl px-4 py-3 shadow-xl border-2 flex items-center gap-2.5 text-sm font-bold ${
              toast.type === "success"
                ? "bg-emerald-950 border-emerald-500 text-white"
                : "bg-red-950 border-red-500 text-white"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* Layout Principal: Menu lateral no desktop + Tabs horizontais no mobile */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 flex-1 flex flex-col lg:flex-row gap-6">
        {/* Navegação Mobile */}
        <nav className="lg:hidden flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {MENU.map(({ id, label, Icon, count }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`shrink-0 h-10 px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 border cursor-pointer transition ${
                  active
                    ? "bg-[#FF5A1F] text-white border-[#FF5A1F]"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
                {typeof count === "number" && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Desktop */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-22 rounded-2xl bg-white border-2 border-slate-200 p-2.5 shadow-2xs space-y-1">
            {MENU.map(({ id, label, Icon, count }) => {
              const active = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSection(id)}
                  className={`w-full h-11 px-3.5 rounded-xl text-sm font-bold flex items-center justify-between gap-2 cursor-pointer transition ${
                    active
                      ? "bg-[#FF5A1F] text-white font-extrabold shadow-xs"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                  {typeof count === "number" && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Conteúdo da Seção */}
        <main className="flex-1 min-w-0 space-y-5">
          {schemaError && (
            <div className="rounded-2xl bg-amber-50 border-2 border-[#EAB308] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-amber-950 font-extrabold text-sm">
                <AlertTriangle className="h-5 w-5 text-[#CA8A04]" />
                Tabelas do Supabase ainda não configuradas ou erro de consulta
              </div>
              <p className="text-xs font-mono text-amber-950/90">
                {schemaError}
              </p>
              <p className="text-xs text-slate-800">
                Execute o script SQL de <strong>supabase/schema.sql</strong> no{" "}
                <strong>SQL Editor</strong> do seu projeto Supabase e clique em{" "}
                <strong>Atualizar</strong>.
              </p>
            </div>
          )}

          {section === "resumo" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-slate-950">
                  Visão Geral do Guia Folia BA
                </h1>
                <p className="text-sm font-medium text-slate-600 mt-0.5">
                  Todas as alterações feitas aqui atualizam o site público em tempo real via Supabase.
                </p>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setSection("blocos")}
                  className="text-left rounded-2xl bg-white border-2 border-slate-200 hover:border-[#FF5A1F] p-5 shadow-2xs transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Atrações
                    </span>
                    <CalendarDays className="h-5 w-5 text-[#FF5A1F]" />
                  </div>
                  <p className="mt-2 text-3xl font-black text-slate-950">
                    {blocos.length}
                  </p>
                  <p className="text-xs font-semibold text-slate-600 mt-1">
                    {blocosAtivos} publicadas no site
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSection("locais")}
                  className="text-left rounded-2xl bg-white border-2 border-slate-200 hover:border-[#EAB308] p-5 shadow-2xs transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Locais no Mapa
                    </span>
                    <MapPin className="h-5 w-5 text-slate-700" />
                  </div>
                  <p className="mt-2 text-3xl font-black text-slate-950">
                    {locais.length}
                  </p>
                  <p className="text-xs font-semibold text-amber-800 mt-1 inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-[#EAB308] text-[#EAB308]" />
                    {locaisPatrocinados} patrocinados (pino dourado)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSection("anuncios")}
                  className="text-left rounded-2xl bg-white border-2 border-slate-200 hover:border-[#EAB308] p-5 shadow-2xs transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Banners / Ads
                    </span>
                    <Megaphone className="h-5 w-5 text-[#CA8A04]" />
                  </div>
                  <p className="mt-2 text-3xl font-black text-slate-950">
                    {anuncios.length}
                  </p>
                  <p className="text-xs font-semibold text-emerald-700 mt-1">
                    {anunciosAtivos} ativos no site
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSection("emergencias")}
                  className="text-left rounded-2xl bg-white border-2 border-slate-200 hover:border-red-400 p-5 shadow-2xs transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Emergência
                    </span>
                    <PhoneCall className="h-5 w-5 text-red-600" />
                  </div>
                  <p className="mt-2 text-3xl font-black text-slate-950">
                    {emergencias.length}
                  </p>
                  <p className="text-xs font-semibold text-slate-600 mt-1">
                    Botões de discagem rápida
                  </p>
                </button>
              </div>

              {/* Atalhos Rápidos */}
              <div className="rounded-2xl bg-white border-2 border-slate-200 p-5 space-y-3 shadow-2xs">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
                  Acesso Rápido de Gestão
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setSection("blocos")}
                    className="p-4 rounded-xl bg-orange-50 hover:bg-orange-100 border border-[#FF5A1F]/40 text-left cursor-pointer transition"
                  >
                    <p className="text-sm font-extrabold text-slate-950">
                      + Gerenciar Atrações
                    </p>
                    <p className="text-xs text-slate-700 mt-0.5">
                      Criar, duplicar, editar horários e marcar circuitos no mapa.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSection("locais")}
                    className="p-4 rounded-xl bg-amber-50 hover:bg-amber-100 border border-[#EAB308] text-left cursor-pointer transition"
                  >
                    <p className="text-sm font-extrabold text-slate-950">
                      + Cadastrar Anunciante no Mapa
                    </p>
                    <p className="text-xs text-slate-700 mt-0.5">
                      Adicionar comércios patrocinados (pino dourado) e gratuitos.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSection("anuncios")}
                    className="p-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-left cursor-pointer transition"
                  >
                    <p className="text-sm font-extrabold text-slate-950">
                      + Criar Banner Patrocínio Master
                    </p>
                    <p className="text-xs text-slate-700 mt-0.5">
                      Editar o banner do topo e campanhas promocionais com prévia.
                    </p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {section === "blocos" && (
            <AdminBlocosManager
              blocos={blocos}
              onRefresh={loadAllData}
              onNotify={showToast}
            />
          )}

          {section === "locais" && (
            <AdminLocaisManager
              locais={locais}
              categorias={categorias}
              onRefresh={loadAllData}
              onOpenCategorias={() => setSection("categorias")}
              onNotify={showToast}
            />
          )}

          {section === "categorias" && (
            <AdminCategoriasManager
              categorias={categorias}
              locais={locais}
              onRefresh={loadAllData}
              onNotify={showToast}
            />
          )}

          {section === "anuncios" && (
            <AdminAnunciosManager
              anuncios={anuncios}
              onRefresh={loadAllData}
              onNotify={showToast}
            />
          )}

          {section === "emergencias" && (
            <AdminEmergenciasManager
              emergencias={emergencias}
              onRefresh={loadAllData}
              onNotify={showToast}
            />
          )}

          {section === "config" && (
            <AdminConfigManager
              config={config}
              onRefresh={loadAllData}
              onNotify={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}
