import { createClient } from "@supabase/supabase-js";
import blocosFallback from "@/data/blocos.json";
import locaisFallback from "@/data/locais.json";
import type { Bloco, LocalServico, SiteDataBundle } from "@/types";
import {
  DEFAULT_ANUNCIOS,
  DEFAULT_CATEGORIAS_LOCAIS,
  DEFAULT_CONFIG,
  DEFAULT_EMERGENCIAS,
} from "./defaults";
import {
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
  isSupabaseConfigured,
} from "./client";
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
} from "./mappers";

export const FALLBACK_SITE_DATA: SiteDataBundle = {
  blocos: blocosFallback as Bloco[],
  locais: locaisFallback as LocalServico[],
  categorias: DEFAULT_CATEGORIAS_LOCAIS,
  anuncios: DEFAULT_ANUNCIOS,
  emergencias: DEFAULT_EMERGENCIAS,
  config: DEFAULT_CONFIG,
  fonteDados: "fallback_local",
};

/**
 * Busca os dados públicos ao vivo no Supabase pelo servidor (SSR).
 * Se as tabelas ainda não tiverem sido criadas no Supabase ou houver falha de rede,
 * faz fallback automático e seguro para os dados locais.
 */
export async function getSiteData(): Promise<SiteDataBundle> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_SITE_DATA;
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            cache: "no-store",
          }),
      },
    });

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
        .eq("ativo", true)
        .order("ordem", { ascending: true })
        .order("horario", { ascending: true }),
      supabase
        .from("locais")
        .select("*")
        .eq("ativo", true)
        .order("is_patrocinado", { ascending: false })
        .order("nome", { ascending: true }),
      supabase
        .from("categorias_locais")
        .select("*")
        .eq("ativo", true)
        .order("ordem", { ascending: true })
        .order("nome", { ascending: true }),
      supabase
        .from("anuncios")
        .select("*")
        .eq("ativo", true)
        .order("ordem", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("emergencias")
        .select("*")
        .eq("ativo", true)
        .order("ordem", { ascending: true }),
      supabase
        .from("configuracoes_site")
        .select("*")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    const anyError =
      blocosRes.error ||
      locaisRes.error ||
      categoriasRes.error ||
      anunciosRes.error ||
      emergenciasRes.error ||
      configRes.error;

    if (anyError) {
      return {
        blocos: blocosRes.error
          ? FALLBACK_SITE_DATA.blocos
          : ((blocosRes.data ?? []) as BlocoRow[]).map(mapBlocoRow),
        locais: locaisRes.error
          ? FALLBACK_SITE_DATA.locais
          : ((locaisRes.data ?? []) as LocalRow[]).map(mapLocalRow),
        categorias: categoriasRes.error
          ? FALLBACK_SITE_DATA.categorias
          : ((categoriasRes.data ?? []) as CategoriaLocalRow[]).map(
              mapCategoriaLocalRow
            ),
        anuncios: anunciosRes.error
          ? FALLBACK_SITE_DATA.anuncios
          : ((anunciosRes.data ?? []) as AnuncioRow[]).map(mapAnuncioRow),
        emergencias: emergenciasRes.error
          ? FALLBACK_SITE_DATA.emergencias
          : ((emergenciasRes.data ?? []) as EmergenciaRow[]).map(
              mapEmergenciaRow
            ),
        config:
          configRes.error || !configRes.data
            ? FALLBACK_SITE_DATA.config
            : mapConfigRow(configRes.data as ConfigRow),
        fonteDados: "fallback_local",
      };
    }

    return {
      blocos: ((blocosRes.data ?? []) as BlocoRow[]).map(mapBlocoRow),
      locais: ((locaisRes.data ?? []) as LocalRow[]).map(mapLocalRow),
      categorias: ((categoriasRes.data ?? []) as CategoriaLocalRow[]).map(
        mapCategoriaLocalRow
      ),
      anuncios: ((anunciosRes.data ?? []) as AnuncioRow[]).map(mapAnuncioRow),
      emergencias: ((emergenciasRes.data ?? []) as EmergenciaRow[]).map(
        mapEmergenciaRow
      ),
      config: configRes.data
        ? mapConfigRow(configRes.data as ConfigRow)
        : DEFAULT_CONFIG,
      fonteDados: "supabase",
    };
  } catch {
    return FALLBACK_SITE_DATA;
  }
}
