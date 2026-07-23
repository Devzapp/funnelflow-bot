-- Suporte às PÁGINAS FIXAS trazidas do projeto anterior (tiagotaz/paginas-devzapp):
-- /clinicas, /clinicas-ai, /diagnostico. Essas páginas usam Supabase DIRETO do
-- navegador (anon key), diferente do resto do funnelflow (que usa API interna).
-- Por isso aqui há políticas RLS explícitas para o role anon:
--   - devzapp_pages: leitura pública (SEO + config das landings dinâmicas)
--   - quiz_leads:    inserção pública (captura de lead pelo quiz)  [sem leitura]

-- PÁGINAS DINÂMICAS / SEO ----------------------------------------------------
create table if not exists public.devzapp_pages (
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
create index if not exists devzapp_pages_slug_idx on public.devzapp_pages (slug);

-- LEADS DO QUIZ --------------------------------------------------------------
create table if not exists public.quiz_leads (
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
create index if not exists quiz_leads_created_idx on public.quiz_leads (created_at desc);

-- RLS -----------------------------------------------------------------------
alter table public.devzapp_pages enable row level security;
alter table public.quiz_leads    enable row level security;

drop policy if exists "devzapp_pages_read" on public.devzapp_pages;
create policy "devzapp_pages_read" on public.devzapp_pages
  for select to anon, authenticated using (true);

drop policy if exists "quiz_leads_insert" on public.quiz_leads;
create policy "quiz_leads_insert" on public.quiz_leads
  for insert to anon, authenticated with check (true);
