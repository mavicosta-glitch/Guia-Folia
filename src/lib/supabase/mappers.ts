import type {
  AnuncioBanner,
  Bloco,
  CategoriaLocalItem,
  ConfiguracoesSite,
  ContatoEmergencia,
  LocalServico,
} from "@/types";

/**
 * Mapeadores entre colunas snake_case do PostgreSQL (Supabase)
 * e interfaces camelCase da aplicação.
 */

export interface BlocoRow {
  id: string;
  nome: string;
  artista: string;
  dia: Bloco["dia"];
  horario: string;
  tipo: Bloco["tipo"];
  circuito: Bloco["circuito"];
  lat: number;
  lng: number;
  ativo: boolean;
  ordem: number;
}

export interface CategoriaLocalRow {
  id: string;
  nome: string;
  ordem: number;
  ativo: boolean;
}

export interface LocalRow {
  id: string;
  nome: string;
  categoria: LocalServico["categoria"];
  bairro: string;
  endereco: string;
  horario: string;
  whatsapp: string;
  is_patrocinado: boolean;
  imagem_url: string;
  fotos?: string[] | null;
  lat: number;
  lng: number;
  ativo: boolean;
}

export interface AnuncioRow {
  id: string;
  posicao: AnuncioBanner["posicao"];
  selo: string;
  marca: string;
  descricao: string;
  texto_botao: string;
  url: string;
  imagem_url: string;
  cor_destaque: AnuncioBanner["corDestaque"];
  ativo: boolean;
  ordem: number;
}

export interface EmergenciaRow {
  id: string;
  titulo: string;
  subtitulo: string;
  numero: string;
  icone: ContatoEmergencia["icone"];
  cor: ContatoEmergencia["cor"];
  ordem: number;
  ativo: boolean;
}

export interface ConfigRow {
  id: number;
  nome_site: string;
  subtitulo_site: string;
  badge_status: string;
  exibir_badge_status: boolean;
  anunciar_titulo: string;
  anunciar_descricao: string;
  anunciar_texto_botao: string;
  anunciar_whatsapp_numero: string;
  anunciar_whatsapp_mensagem: string;
  rodape_texto: string;
}

export function mapBlocoRow(row: BlocoRow): Bloco {
  return {
    id: row.id,
    nome: row.nome,
    artista: row.artista,
    dia: row.dia,
    horario: row.horario,
    tipo: row.tipo,
    circuito: row.circuito,
    lat: Number(row.lat),
    lng: Number(row.lng),
    ativo: row.ativo,
    ordem: row.ordem,
  };
}

export function mapCategoriaLocalRow(
  row: CategoriaLocalRow
): CategoriaLocalItem {
  return {
    id: row.id,
    nome: row.nome,
    ordem: Number(row.ordem ?? 0),
    ativo: Boolean(row.ativo),
  };
}

export function mapLocalRow(row: LocalRow): LocalServico {
  const fotosNormalizadas = Array.isArray(row.fotos)
    ? row.fotos.filter((url): url is string => Boolean(url && url.trim())).slice(0, 5)
    : [];

  if (fotosNormalizadas.length === 0 && row.imagem_url?.trim()) {
    fotosNormalizadas.push(row.imagem_url.trim());
  }

  return {
    id: row.id,
    nome: row.nome,
    categoria: row.categoria,
    bairro: row.bairro,
    endereco: row.endereco,
    horario: row.horario,
    whatsapp: row.whatsapp ?? "",
    isPatrocinado: Boolean(row.is_patrocinado),
    imagemUrl: row.imagem_url || fotosNormalizadas[0] || "",
    fotos: fotosNormalizadas,
    lat: Number(row.lat),
    lng: Number(row.lng),
    ativo: row.ativo,
  };
}

export function mapAnuncioRow(row: AnuncioRow): AnuncioBanner {
  return {
    id: row.id,
    posicao: row.posicao,
    selo: row.selo,
    marca: row.marca,
    descricao: row.descricao,
    textoBotao: row.texto_botao,
    url: row.url,
    imagemUrl: row.imagem_url ?? "",
    corDestaque: row.cor_destaque,
    ativo: Boolean(row.ativo),
    ordem: Number(row.ordem ?? 0),
  };
}

export function mapEmergenciaRow(row: EmergenciaRow): ContatoEmergencia {
  return {
    id: row.id,
    titulo: row.titulo,
    subtitulo: row.subtitulo,
    numero: row.numero,
    icone: row.icone,
    cor: row.cor,
    ordem: Number(row.ordem ?? 0),
    ativo: Boolean(row.ativo),
  };
}

export function mapConfigRow(row: ConfigRow): ConfiguracoesSite {
  return {
    id: row.id,
    nomeSite: row.nome_site,
    subtituloSite: row.subtitulo_site,
    badgeStatus: row.badge_status,
    exibirBadgeStatus: Boolean(row.exibir_badge_status),
    anunciarTitulo: row.anunciar_titulo,
    anunciarDescricao: row.anunciar_descricao,
    anunciarTextoBotao: row.anunciar_texto_botao,
    anunciarWhatsappNumero: row.anunciar_whatsapp_numero,
    anunciarWhatsappMensagem: row.anunciar_whatsapp_mensagem,
    rodapeTexto: row.rodape_texto,
  };
}
