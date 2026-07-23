-- Facebook Pixel por página.
-- Páginas do construtor: colunas em public.pages.
-- Páginas fixas (código): tabela própria por rota (ex.: 'vsl-oficial').
-- Ambas acessadas só pelas Edge Functions (service_role) — sem RLS aberto.

alter table public.pages
  add column if not exists pixel_id text,
  add column if not exists pixel_event text;

create table if not exists public.fixed_page_settings (
  route        text primary key,
  pixel_id     text,
  pixel_event  text,
  updated_at   timestamptz not null default now()
);

alter table public.fixed_page_settings enable row level security;
