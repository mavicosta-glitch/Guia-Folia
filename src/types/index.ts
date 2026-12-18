export type DiaCarnaval = "Qui" | "Sex" | "Sab" | "Dom" | "Seg" | "Ter";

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
  lat: number;
  lng: number;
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
