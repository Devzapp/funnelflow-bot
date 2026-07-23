-- Bucket público para os assets das páginas (imagens recortadas da referência,
-- logos, etc.). Servidos direto no HTML via /storage/v1/object/public/...
-- Upload é feito só pela Edge Function admin (service_role, ignora RLS).

insert into storage.buckets (id, name, public)
values ('page-assets', 'page-assets', true)
on conflict (id) do update set public = true;
