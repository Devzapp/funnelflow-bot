-- Schema consolidado com prefixo pages_ para conviver com outras tabelas no
-- mesmo projeto Supabase (lhjyijzbutujfyfsnxil, compartilhado). Idempotente:
-- pode rodar em projeto novo ou já existente sem quebrar nada.
--
-- Modelo de segurança:
--   pages_pages / pages_leads / pages_admin_users / pages_fixed_settings
--     → RLS ON, SEM políticas (deny-all p/ anon). Só a service_role (Edge
--       Functions admin/public) acessa. Essa é a "API interna".
--   pages_dynamic / pages_quiz_leads
--     → usadas DIRETO do navegador (anon key) pelas páginas fixas, com políticas
--       explícitas (leitura pública / inserção pública).

create extension if not exists pgcrypto;

-- ===== CONSTRUTOR (API interna) ============================================
create table if not exists public.pages_pages (
  id                uuid primary key default gen_random_uuid(),
  name              text not null default 'Nova página',
  slug              text not null unique,
  status            text not null default 'draft' check (status in ('draft','active')),
  title             text,
  mode              text not null default 'blocks' check (mode in ('blocks','html')),
  html              text,
  pixel_id          text,
  pixel_event       text,
  seo_title         text,
  seo_description   text,
  og_image          text,
  primary_color     text not null default '#4f46e5',
  background_color  text not null default '#ffffff',
  font_family       text not null default 'Inter',
  blocks            jsonb not null default '[]'::jsonb,
  disabled_at       timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists pages_pages_status_idx  on public.pages_pages (status);
create index if not exists pages_pages_updated_idx on public.pages_pages (updated_at desc);
alter table public.pages_pages enable row level security;

create table if not exists public.pages_leads (
  id          uuid primary key default gen_random_uuid(),
  page_id     uuid references public.pages_pages(id) on delete cascade,
  page_name   text,
  slug        text,
  name        text,
  email       text,
  phone       text,
  created_at  timestamptz not null default now()
);
create index if not exists pages_leads_page_idx    on public.pages_leads (page_id);
create index if not exists pages_leads_created_idx on public.pages_leads (created_at desc);
alter table public.pages_leads enable row level security;

create table if not exists public.pages_admin_users (
  id             uuid primary key default gen_random_uuid(),
  email          text not null unique,
  name           text,
  password_hash  text not null,
  role           text not null default 'editor' check (role in ('super_admin','editor')),
  active         boolean not null default true,
  created_at     timestamptz not null default now()
);
alter table public.pages_admin_users enable row level security;

create table if not exists public.pages_fixed_settings (
  route        text primary key,
  pixel_id     text,
  pixel_event  text,
  updated_at   timestamptz not null default now()
);
alter table public.pages_fixed_settings enable row level security;

-- Super admin inicial (senha padrão: devzapp-admin — TROQUE após entrar).
insert into public.pages_admin_users (email, name, password_hash, role)
values (
  'tiagotaz@gmail.com',
  'Super Admin',
  'pbkdf2$100000$b7f245a5171d8aec2d4085eabb6a677f$b36706d8830aaf7b4294ff61be4a541413b4949702955af38d0cc9d8f0b10383',
  'super_admin'
)
on conflict (email) do nothing;

-- ===== PÁGINAS FIXAS (browser-direct) ======================================
create table if not exists public.pages_dynamic (
  id text primary key,
  slug text unique not null,
  niche text not null,
  target_audience text,
  prompt text,
  created_at timestamptz default now(),

  seo_title text,
  seo_description text,
  og_title text,
  og_description text,
  og_image text,
  canonical_url text,

  landing_title text,
  landing_subtitle text,
  landing_cta text,
  landing_tag text,
  pain_points_section_label text,
  pain_points_title text,
  pain_points_subtitle text,
  benefits_section_label text,
  benefits_title text,
  benefits_subtitle text,
  landing_pain_points jsonb,
  landing_benefits jsonb,

  quiz_title text,
  quiz_subtitle text,
  quiz_questions jsonb,
  automations jsonb,

  how_it_works jsonb,
  features_highlights jsonb,
  differentials jsonb,
  results jsonb,
  pricing jsonb,
  testimonials jsonb,
  faq jsonb,
  dashboard_showcase jsonb,
  footer jsonb
);
create index if not exists pages_dynamic_slug_idx on public.pages_dynamic (slug);

create table if not exists public.pages_quiz_leads (
  id           uuid primary key default gen_random_uuid(),
  name         text,
  phone        text,
  email        text,
  specialty    text,
  score        numeric,
  lost_revenue numeric,
  answers      jsonb,
  origin_page  text,
  created_at   timestamptz default now()
);
create index if not exists pages_quiz_leads_created_idx on public.pages_quiz_leads (created_at desc);

alter table public.pages_dynamic    enable row level security;
alter table public.pages_quiz_leads enable row level security;

drop policy if exists "pages_dynamic_read" on public.pages_dynamic;
create policy "pages_dynamic_read" on public.pages_dynamic
  for select to anon, authenticated using (true);

drop policy if exists "pages_quiz_leads_insert" on public.pages_quiz_leads;
create policy "pages_quiz_leads_insert" on public.pages_quiz_leads
  for insert to anon, authenticated with check (true);

-- ===== STORAGE =============================================================
insert into storage.buckets (id, name, public)
values ('pages-assets', 'pages-assets', true)
on conflict (id) do update set public = true;
