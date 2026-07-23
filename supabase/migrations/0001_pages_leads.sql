-- Estrutura do construtor de páginas: pages + leads.
-- RLS habilitado SEM políticas para anon: nenhum acesso direto às tabelas pelo
-- navegador. Todo acesso passa pelas Edge Functions (admin/public) usando a
-- service_role, que ignora RLS. Isso é a "API interna".

create extension if not exists pgcrypto;

-- PÁGINAS -------------------------------------------------------------------
create table if not exists public.pages (
  id                uuid primary key default gen_random_uuid(),
  name              text not null default 'Nova página',
  slug              text not null unique,
  status            text not null default 'draft' check (status in ('draft', 'active')),
  title             text,
  primary_color     text not null default '#4f46e5',
  background_color  text not null default '#ffffff',
  font_family       text not null default 'Inter',
  blocks            jsonb not null default '[]'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists pages_status_idx on public.pages (status);
create index if not exists pages_updated_idx on public.pages (updated_at desc);

-- LEADS ---------------------------------------------------------------------
create table if not exists public.leads (
  id          uuid primary key default gen_random_uuid(),
  page_id     uuid references public.pages(id) on delete cascade,
  page_name   text,
  slug        text,
  name        text,
  email       text,
  phone       text,
  created_at  timestamptz not null default now()
);

create index if not exists leads_page_idx on public.leads (page_id);
create index if not exists leads_created_idx on public.leads (created_at desc);

-- updated_at automático nas páginas -----------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists pages_set_updated_at on public.pages;
create trigger pages_set_updated_at
  before update on public.pages
  for each row execute function public.set_updated_at();

-- RLS: liga, mas não cria políticas (deny-all para anon/authenticated).
-- service_role ignora RLS -> Edge Functions acessam normalmente.
alter table public.pages enable row level security;
alter table public.leads enable row level security;
