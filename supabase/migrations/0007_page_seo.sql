-- SEO por página do construtor: título, descrição e imagem (OG) para
-- compartilhamento/indexação. Aplicados no <head> ao abrir a página.
alter table public.pages
  add column if not exists seo_title text,
  add column if not exists seo_description text,
  add column if not exists og_image text;
