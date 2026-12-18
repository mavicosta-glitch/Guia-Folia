# Guia Folia BA

Aplicação web estilo PWA **Mobile-First**, leve e de alto contraste, para a programação de Carnaval e mapa interativo de serviços locais de Salvador (Bahia).

## Como executar localmente

```bash
npm install
npm run dev
```

Para build de produção:

```bash
npm run build
npm run start
```

## Onde substituir pelos dados reais

- **Programação de blocos:** `src/data/blocos.json`
- **Serviços e estabelecimentos no mapa:** `src/data/locais.json` (marque `"isPatrocinado": true` para destaque dourado no mapa e listagem em **Destaques Recomendados**)
- **Banner de Patrocínio Master (topo da aba Programação):** constante `PATROCINIO_MASTER` no topo de `src/components/ProgramacaoTab.tsx`
- **WhatsApp B2B ("Anunciar no Guia" na aba Serviços):** constantes `WHATSAPP_ANUNCIAR_NUMERO` e `WHATSAPP_ANUNCIAR_MENSAGEM` no topo de `src/components/ServicosTab.tsx`
