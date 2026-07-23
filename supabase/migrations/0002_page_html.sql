-- Modo de página: 'blocks' (construtor de blocos) ou 'html' (HTML fiel gerado
-- pela IA a partir de uma imagem de referência). No modo html, a página é um
-- documento HTML autossuficiente guardado em `html` e renderizado num iframe.

alter table public.pages
  add column if not exists mode text not null default 'blocks' check (mode in ('blocks', 'html'));

alter table public.pages
  add column if not exists html text;
