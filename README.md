# Guia Folia BA

Aplicação web estilo PWA **Mobile-First** (com layout completo de site no desktop), leve e de alto contraste, para a programação de Carnaval e mapa interativo de serviços locais de Salvador (Bahia), com **Painel Admin (`/admin`)** integrado ao **Supabase**.

## Como executar localmente

```bash
npm install
npm run dev
```

Acesse:
- Site público: `http://localhost:3000`
- Painel Admin: `http://localhost:3000/admin`

## Configuração do Supabase

1. Crie/configure `.env.local` (baseado em `.env.example`) com:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `MAPBOX_ACCESS_TOKEN` *(somente no servidor — **não** use prefixo `NEXT_PUBLIC_`; os tiles do Mapbox são servidos pelo proxy `/api/mapbox/tiles/[z]/[x]/[y]` sem expor a chave no navegador)*
2. No painel do Supabase, abra o **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Crie seu usuário administrador em **Authentication → Users → Add user → Create new user** (marque **Auto Confirm User**).
4. Entre em `/admin` com o e-mail e senha criados para gerenciar:
   - **Atrações (Blocos / Pipocas / Camarotes)** com seletor de coordenadas no mapa
   - **Locais & Anunciantes no Mapa** (com toggle de Destaque Patrocinado + upload de imagem)
   - **Anúncios & Banners** (Patrocínio Master no topo e banners na aba Serviços, com prévia ao vivo)
   - **Emergência & Utilidade** (botões `tel:` configuráveis)
   - **Configurações Gerais do Site** e card comercial B2B ("Anunciar no Guia")
