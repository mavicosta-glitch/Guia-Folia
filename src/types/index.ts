export const DATAS_CARNAVAL = [
  "29/01",
  "30/01",
  "31/01",
  "01/02",
  "02/02",
  "03/02",
  "04/02",
  "05/02",
  "06/02",
  "07/02",
  "08/02",
  "09/02",
  "10/02",
] as const;

export type DiaCarnaval = (typeof DATAS_CARNAVAL)[number];

export type TipoBloco = "Pipoca" | "Bloco" | "Camarote";

export type Circuito = "Barra-Ondina" | "Campo Grande" | "Pelourinho";

export interface Bloco {
  id: string;
  nome: string;
  artista: string;
  dia: DiaCarnaval;
  horario: string;
  tipo: TipoBloco;
  circuito: Circuito;
  lat: number;
  lng: number;
  ativo?: boolean;
  ordem?: number;
}

export type CategoriaLocal =
  | "Farmácia"
  | "Customização"
  | "Restaurante"
  | "Posto Médico"
  | "Táxi/Transfer"
  | "Beleza Express";

export interface LocalServico {
  id: string;
  nome: string;
  categoria: CategoriaLocal;
  bairro: string;
  endereco: string;
  horario: string;
  whatsapp: string;
  isPatrocinado: boolean;
  imagemUrl?: string;
  fotos?: string[];
  lat: number;
  lng: number;
  ativo?: boolean;
}

export type PosicaoAnuncio = "topo_programacao" | "servicos_banner";
export type CorAnuncio = "dourado" | "laranja" | "escuro";

export interface AnuncioBanner {
  id: string;
  posicao: PosicaoAnuncio;
  selo: string;
  marca: string;
  descricao: string;
  textoBotao: string;
  url: string;
  imagemUrl?: string;
  corDestaque: CorAnuncio;
  ativo: boolean;
  ordem: number;
}

export type IconeEmergencia = "heart" | "shield" | "flame" | "phone";
export type CorEmergencia = "vermelho" | "escuro" | "laranja" | "azul";

export interface ContatoEmergencia {
  id: string;
  titulo: string;
  subtitulo: string;
  numero: string;
  icone: IconeEmergencia;
  cor: CorEmergencia;
  ordem: number;
  ativo: boolean;
}

export interface ConfiguracoesSite {
  id: number;
  nomeSite: string;
  subtituloSite: string;
  badgeStatus: string;
  exibirBadgeStatus: boolean;
  anunciarTitulo: string;
  anunciarDescricao: string;
  anunciarTextoBotao: string;
  anunciarWhatsappNumero: string;
  anunciarWhatsappMensagem: string;
  rodapeTexto: string;
}

export interface SiteDataBundle {
  blocos: Bloco[];
  locais: LocalServico[];
  anuncios: AnuncioBanner[];
  emergencias: ContatoEmergencia[];
  config: ConfiguracoesSite;
  fonteDados: "supabase" | "fallback_local";
}

export type AbaAtiva = "programacao" | "mapa" | "servicos";

export type FiltroCategoriaMapa =
  | "Todos"
  | "Farmácia"
  | "Customização"
  | "Restaurante"
  | "Posto Médico"
  | "Táxi"
  | "Beleza Express";

export type ItemSelecionadoMapa =
  | { kind: "local"; item: LocalServico }
  | { kind: "bloco"; item: Bloco };
