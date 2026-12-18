import type {
  AnuncioBanner,
  ConfiguracoesSite,
  ContatoEmergencia,
} from "@/types";

export const DEFAULT_CONFIG: ConfiguracoesSite = {
  id: 1,
  nomeSite: "Guia Folia BA",
  subtituloSite: "Carnaval de Salvador • Programação Oficial",
  badgeStatus: "Ao vivo",
  exibirBadgeStatus: true,
  anunciarTitulo: "Apareça em destaque no mapa do Carnaval",
  anunciarDescricao:
    "Tem uma loja, bar ou serviço perto do circuito? Destaque sua marca aqui e apareça para milhares de turistas.",
  anunciarTextoBotao: "Anunciar no Guia",
  anunciarWhatsappNumero: "5571999990000",
  anunciarWhatsappMensagem:
    "Olá! Tenho uma loja/serviço perto do circuito e quero anunciar no Guia Folia BA.",
  rodapeTexto:
    "Guia interativo de programação e serviços do Carnaval de Salvador.",
};

export const DEFAULT_ANUNCIOS: AnuncioBanner[] = [
  {
    id: "anuncio-default-1",
    posicao: "topo_programacao",
    selo: "Oferecimento",
    marca: "Energia da Bahia Telecom",
    descricao: "5G nos circuitos para você curtir e compartilhar tudo.",
    textoBotao: "Conhecer",
    url: "https://example.com/patrocinador-master",
    imagemUrl: "",
    corDestaque: "dourado",
    ativo: true,
    ordem: 1,
  },
];

export const DEFAULT_EMERGENCIAS: ContatoEmergencia[] = [
  {
    id: "emerg-1",
    titulo: "SAMU",
    subtitulo: "Emergência Médica",
    numero: "192",
    icone: "heart",
    cor: "vermelho",
    ordem: 1,
    ativo: true,
  },
  {
    id: "emerg-2",
    titulo: "Polícia Militar",
    subtitulo: "Segurança e Ocorrências",
    numero: "190",
    icone: "shield",
    cor: "escuro",
    ordem: 2,
    ativo: true,
  },
  {
    id: "emerg-3",
    titulo: "Bombeiros",
    subtitulo: "Resgate e Salvamento",
    numero: "193",
    icone: "flame",
    cor: "laranja",
    ordem: 3,
    ativo: true,
  },
];
