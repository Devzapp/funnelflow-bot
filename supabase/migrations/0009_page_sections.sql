-- Modo "seções híbridas": a página vira uma lista de seções (fragmentos HTML).
-- Nova coluna sections (jsonb) + o modo 'sections' passa a ser válido.
alter table public.pages_pages
  add column if not exists sections jsonb not null default '[]'::jsonb;

alter table public.pages_pages drop constraint if exists pages_pages_mode_check;
alter table public.pages_pages
  add constraint pages_pages_mode_check check (mode in ('blocks', 'html', 'sections'));
