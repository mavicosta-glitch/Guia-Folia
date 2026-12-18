-- ============================================================================
-- GUIA FOLIA BA — SCHEMA COMPLETO PARA SUPABASE (SQL EDITOR)
-- Cole todo este script no SQL Editor do Supabase e clique em "Run".
-- Seguro para executar mais de uma vez (idempotente).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Função auxiliar para atualizar updated_at automaticamente
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. TABELA: configuracoes_site (Registro único com configurações globais)
-- ============================================================================
create table if not exists public.configuracoes_site (
  id integer primary key default 1 check (id = 1),
  nome_site text not null default 'Guia Folia BA',
  subtitulo_site text not null default 'Carnaval de Salvador • Programação Oficial',
  badge_status text not null default 'Ao vivo',
  exibir_badge_status boolean not null default true,
  anunciar_titulo text not null default 'Apareça em destaque no mapa do Carnaval',
  anunciar_descricao text not null default 'Tem uma loja, bar ou serviço perto do circuito? Destaque sua marca aqui e apareça para milhares de turistas.',
  anunciar_texto_botao text not null default 'Anunciar no Guia',
  anunciar_whatsapp_numero text not null default '5571999990000',
  anunciar_whatsapp_mensagem text not null default 'Olá! Tenho uma loja/serviço perto do circuito e quero anunciar no Guia Folia BA.',
  rodape_texto text not null default 'Guia interativo de programação e serviços do Carnaval de Salvador.',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_configuracoes_site_updated_at on public.configuracoes_site;
create trigger trg_configuracoes_site_updated_at
before update on public.configuracoes_site
for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. TABELA: blocos (Programação de atrações, pipocas, blocos e camarotes)
-- ============================================================================
create table if not exists public.blocos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  artista text not null,
  dia text not null check (
    dia in (
      '29/01',
      '30/01',
      '31/01',
      '01/02',
      '02/02',
      '03/02',
      '04/02',
      '05/02',
      '06/02',
      '07/02',
      '08/02',
      '09/02',
      '10/02'
    )
  ),
  horario text not null,
  tipo text not null check (tipo in ('Pipoca', 'Bloco', 'Camarote')),
  circuito text not null check (circuito in ('Barra-Ondina', 'Campo Grande', 'Pelourinho')),
  lat double precision not null,
  lng double precision not null,
  ativo boolean not null default true,
  ordem integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blocos_ativo_ordem on public.blocos (ativo, ordem, horario);
create index if not exists idx_blocos_dia_circuito on public.blocos (dia, circuito);

drop trigger if exists trg_blocos_updated_at on public.blocos;
create trigger trg_blocos_updated_at
before update on public.blocos
for each row execute function public.set_updated_at();

-- ============================================================================
-- 2.5 TABELA: categorias_locais (Categorias dinâmicas de estabelecimentos)
-- ============================================================================
create table if not exists public.categorias_locais (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique check (char_length(btrim(nome)) > 0),
  ordem integer not null default 0,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categorias_locais_ativo_ordem
  on public.categorias_locais (ativo, ordem, nome);

drop trigger if exists trg_categorias_locais_updated_at on public.categorias_locais;
create trigger trg_categorias_locais_updated_at
before update on public.categorias_locais
for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. TABELA: locais (Estabelecimentos no mapa e Destaques Patrocinados)
-- ============================================================================
create table if not exists public.locais (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria text not null references public.categorias_locais (nome) on update cascade on delete restrict,
  bairro text not null,
  endereco text not null,
  horario text not null,
  whatsapp text not null default '',
  is_patrocinado boolean not null default false,
  imagem_url text not null default '',
  fotos text[] not null default '{}'::text[] check (cardinality(fotos) <= 5),
  lat double precision not null,
  lng double precision not null,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_locais_ativo_patrocinado on public.locais (ativo, is_patrocinado);
create index if not exists idx_locais_categoria on public.locais (categoria);

drop trigger if exists trg_locais_updated_at on public.locais;
create trigger trg_locais_updated_at
before update on public.locais
for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. TABELA: anuncios (Banners de Patrocínio Master e campanhas no site)
-- ============================================================================
create table if not exists public.anuncios (
  id uuid primary key default gen_random_uuid(),
  posicao text not null default 'topo_programacao' check (
    posicao in ('topo_programacao', 'servicos_banner')
  ),
  selo text not null default 'Oferecimento',
  marca text not null,
  descricao text not null,
  texto_botao text not null default 'Conhecer',
  url text not null,
  imagem_url text not null default '',
  cor_destaque text not null default 'dourado' check (
    cor_destaque in ('dourado', 'laranja', 'escuro')
  ),
  ativo boolean not null default true,
  ordem integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_anuncios_posicao_ativo on public.anuncios (posicao, ativo, ordem);

drop trigger if exists trg_anuncios_updated_at on public.anuncios;
create trigger trg_anuncios_updated_at
before update on public.anuncios
for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. TABELA: emergencias (Contatos rápidos de discagem tel: na aba Serviços)
-- ============================================================================
create table if not exists public.emergencias (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  subtitulo text not null,
  numero text not null,
  icone text not null default 'phone' check (
    icone in ('heart', 'shield', 'flame', 'phone')
  ),
  cor text not null default 'vermelho' check (
    cor in ('vermelho', 'escuro', 'laranja', 'azul')
  ),
  ordem integer not null default 0,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_emergencias_ativo_ordem on public.emergencias (ativo, ordem);

drop trigger if exists trg_emergencias_updated_at on public.emergencias;
create trigger trg_emergencias_updated_at
before update on public.emergencias
for each row execute function public.set_updated_at();

-- ============================================================================
-- 6. PERMISSÕES E ROW LEVEL SECURITY (RLS)
-- Visitantes (anon): apenas leitura dos registros ativos.
-- Admin logado (authenticated): leitura completa + inserir, editar e excluir.
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.configuracoes_site, public.blocos, public.categorias_locais, public.locais, public.anuncios, public.emergencias to anon;
grant all on public.configuracoes_site, public.blocos, public.categorias_locais, public.locais, public.anuncios, public.emergencias to authenticated;

alter table public.configuracoes_site enable row level security;
alter table public.blocos enable row level security;
alter table public.categorias_locais enable row level security;
alter table public.locais enable row level security;
alter table public.anuncios enable row level security;
alter table public.emergencias enable row level security;

-- configuracoes_site
drop policy if exists "Leitura publica configuracoes_site" on public.configuracoes_site;
create policy "Leitura publica configuracoes_site"
  on public.configuracoes_site for select
  to anon
  using (true);

drop policy if exists "Admin gerencia configuracoes_site" on public.configuracoes_site;
create policy "Admin gerencia configuracoes_site"
  on public.configuracoes_site for all
  to authenticated
  using (true)
  with check (true);

-- blocos
drop policy if exists "Leitura publica blocos ativos" on public.blocos;
create policy "Leitura publica blocos ativos"
  on public.blocos for select
  to anon
  using (ativo = true);

drop policy if exists "Admin gerencia blocos" on public.blocos;
create policy "Admin gerencia blocos"
  on public.blocos for all
  to authenticated
  using (true)
  with check (true);

-- categorias_locais
drop policy if exists "Leitura publica categorias_locais ativas" on public.categorias_locais;
create policy "Leitura publica categorias_locais ativas"
  on public.categorias_locais for select
  to anon
  using (ativo = true);

drop policy if exists "Admin gerencia categorias_locais" on public.categorias_locais;
create policy "Admin gerencia categorias_locais"
  on public.categorias_locais for all
  to authenticated
  using (true)
  with check (true);

-- locais
drop policy if exists "Leitura publica locais ativos" on public.locais;
create policy "Leitura publica locais ativos"
  on public.locais for select
  to anon
  using (ativo = true);

drop policy if exists "Admin gerencia locais" on public.locais;
create policy "Admin gerencia locais"
  on public.locais for all
  to authenticated
  using (true)
  with check (true);

-- anuncios
drop policy if exists "Leitura publica anuncios ativos" on public.anuncios;
create policy "Leitura publica anuncios ativos"
  on public.anuncios for select
  to anon
  using (ativo = true);

drop policy if exists "Admin gerencia anuncios" on public.anuncios;
create policy "Admin gerencia anuncios"
  on public.anuncios for all
  to authenticated
  using (true)
  with check (true);

-- emergencias
drop policy if exists "Leitura publica emergencias ativas" on public.emergencias;
create policy "Leitura publica emergencias ativas"
  on public.emergencias for select
  to anon
  using (ativo = true);

drop policy if exists "Admin gerencia emergencias" on public.emergencias;
create policy "Admin gerencia emergencias"
  on public.emergencias for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================================
-- 7. STORAGE BUCKET PARA UPLOAD DE IMAGENS (Logos de anúncios e fotos de locais)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'midia',
  'midia',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Leitura publica bucket midia" on storage.objects;
create policy "Leitura publica bucket midia"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'midia');

drop policy if exists "Admin envia arquivos bucket midia" on storage.objects;
create policy "Admin envia arquivos bucket midia"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'midia');

drop policy if exists "Admin atualiza arquivos bucket midia" on storage.objects;
create policy "Admin atualiza arquivos bucket midia"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'midia');

drop policy if exists "Admin exclui arquivos bucket midia" on storage.objects;
create policy "Admin exclui arquivos bucket midia"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'midia');

-- ============================================================================
-- 8. DADOS INICIAIS (SEED) — Só insere se a tabela ainda estiver vazia
-- ============================================================================

-- Configurações padrão do site
insert into public.configuracoes_site (id)
values (1)
on conflict (id) do nothing;

-- 10 Blocos iniciais de Salvador
insert into public.blocos (nome, artista, dia, horario, tipo, circuito, lat, lng, ordem)
select * from (values
  ('Pipoca da Ivete', 'Ivete Sangalo', '04/02', '17:00', 'Pipoca', 'Barra-Ondina', -13.0103, -38.5329, 1),
  ('Pipoca do GG', 'Léo Santana', '05/02', '18:00', 'Pipoca', 'Barra-Ondina', -13.0087, -38.5205, 2),
  ('Camarote Salvador', 'Alok & Léo Santana', '05/02', '19:00', 'Camarote', 'Barra-Ondina', -13.0108, -38.5082, 3),
  ('Bloco Coruja', 'Ivete Sangalo', '06/02', '17:30', 'Bloco', 'Barra-Ondina', -13.0102, -38.5145, 4),
  ('Pipoca do Saulo', 'Saulo Fernandes', '06/02', '15:00', 'Pipoca', 'Campo Grande', -12.9896, -38.5211, 5),
  ('Bloco Camaleão', 'Bell Marques', '07/02', '16:30', 'Bloco', 'Barra-Ondina', -13.0096, -38.5268, 6),
  ('Filhos de Gandhy', 'Bateria Filhos de Gandhy', '07/02', '15:30', 'Bloco', 'Campo Grande', -12.9845, -38.5180, 7),
  ('Navio Pirata BaianaSystem', 'BaianaSystem', '08/02', '20:00', 'Pipoca', 'Campo Grande', -12.9772, -38.5146, 8),
  ('Olodum no Pelô', 'Banda Olodum', '08/02', '18:30', 'Bloco', 'Pelourinho', -12.9715, -38.5083, 9),
  ('Arrastão do Terreiro', 'Carlinhos Brown & Timbalada', '09/02', '16:00', 'Pipoca', 'Pelourinho', -12.9728, -38.5096, 10)
) as v(nome, artista, dia, horario, tipo, circuito, lat, lng, ordem)
where not exists (select 1 from public.blocos limit 1);

-- Categorias iniciais de estabelecimentos
insert into public.categorias_locais (nome, ordem, ativo)
values
  ('Farmácia', 1, true),
  ('Customização', 2, true),
  ('Restaurante', 3, true),
  ('Posto Médico', 4, true),
  ('Táxi/Transfer', 5, true),
  ('Beleza Express', 6, true)
on conflict (nome) do nothing;

-- 12 Locais / Serviços iniciais (5 patrocinados + 7 gratuitos)
insert into public.locais (nome, categoria, bairro, endereco, horario, whatsapp, is_patrocinado, imagem_url, lat, lng)
select * from (values
  ('Ateliê Axé Customizações', 'Customização', 'Barra', 'Rua Marquês de Caravelas, 118 - Barra', '09:00 às 22:00', '5571999990101', true, '', -13.0076, -38.5294),
  ('Drogaria Barra 24h', 'Farmácia', 'Barra', 'Av. Sete de Setembro, 3690 - Barra', '24 horas', '5571999990102', true, '', -13.0061, -38.5308),
  ('Restaurante Sabor da Baía', 'Restaurante', 'Ondina', 'Av. Oceânica, 2400 - Ondina', '11:00 às 02:00', '5571999990103', true, '', -13.0092, -38.5126),
  ('Glitter & Tranças Express', 'Beleza Express', 'Barra', 'Rua Afonso Celso, 245 - Barra', '10:00 às 21:00', '5571999990104', true, '', -13.0049, -38.5271),
  ('Transfer Folia Executivo 24h', 'Táxi/Transfer', 'Ondina', 'Av. Adhemar de Barros, 85 - Ondina', '24 horas', '5571999990105', true, '', -13.0079, -38.5102),
  ('Posto Médico Módulo Barra', 'Posto Médico', 'Barra', 'Praça do Farol da Barra, s/n', '24 horas (Carnaval)', '', false, '', -13.0098, -38.5321),
  ('Posto Médico Campo Grande', 'Posto Médico', 'Campo Grande', 'Praça 2 de Julho (Campo Grande), s/n', '24 horas (Carnaval)', '', false, '', -12.9891, -38.5223),
  ('Farmácia Popular do Centro', 'Farmácia', 'Campo Grande', 'Av. Sete de Setembro, 1420 - Centro', '08:00 às 23:00', '5571999990108', false, '', -12.9858, -38.5192),
  ('Cantina do Pelô', 'Restaurante', 'Pelourinho', 'Rua das Laranjeiras, 42 - Pelourinho', '11:30 às 23:30', '5571999990109', false, '', -12.9722, -38.5089),
  ('Ponto de Táxi Praça Castro Alves', 'Táxi/Transfer', 'Centro', 'Praça Castro Alves, s/n - Centro', '24 horas', '', false, '', -12.9768, -38.5152),
  ('Abadá Rápido Ondina', 'Customização', 'Ondina', 'Rua Macapá, 310 - Ondina', '10:00 às 20:00', '5571999990111', false, '', -13.0068, -38.5162),
  ('Make & Brilho Pelourinho', 'Beleza Express', 'Pelourinho', 'Largo do Cruzeiro de São Francisco, 19', '11:00 às 20:00', '5571999990112', false, '', -12.9736, -38.5091)
) as v(nome, categoria, bairro, endereco, horario, whatsapp, is_patrocinado, imagem_url, lat, lng)
where not exists (select 1 from public.locais limit 1);

-- Banner de Patrocínio Master inicial
insert into public.anuncios (posicao, selo, marca, descricao, texto_botao, url, imagem_url, cor_destaque, ativo, ordem)
select 'topo_programacao', 'Oferecimento', 'Energia da Bahia Telecom', '5G nos circuitos para você curtir e compartilhar tudo.', 'Conhecer', 'https://example.com/patrocinador-master', '', 'dourado', true, 1
where not exists (select 1 from public.anuncios limit 1);

-- Contatos de Emergência iniciais
insert into public.emergencias (titulo, subtitulo, numero, icone, cor, ordem, ativo)
select * from (values
  ('SAMU', 'Emergência Médica', '192', 'heart', 'vermelho', 1, true),
  ('Polícia Militar', 'Segurança e Ocorrências', '190', 'shield', 'escuro', 2, true),
  ('Bombeiros', 'Resgate e Salvamento', '193', 'flame', 'laranja', 3, true)
) as v(titulo, subtitulo, numero, icone, cor, ordem, ativo)
where not exists (select 1 from public.emergencias limit 1);
