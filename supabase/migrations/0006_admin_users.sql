-- Usuários do admin (quem pode criar/editar páginas) + soft-delete de páginas.
-- Mesmo modelo de segurança das demais tabelas: RLS habilitado SEM políticas
-- (deny-all para anon) — só a service_role (Edge Function "admin") acessa.

create extension if not exists pgcrypto;

-- USUÁRIOS DO ADMIN ---------------------------------------------------------
-- role:
--   super_admin → tudo (gerencia usuários, desabilita/reativa páginas)
--   editor      → cria e edita páginas (não gerencia usuários nem desabilita)
create table if not exists public.admin_users (
  id             uuid primary key default gen_random_uuid(),
  email          text not null unique,
  name           text,
  password_hash  text not null,
  role           text not null default 'editor' check (role in ('super_admin', 'editor')),
  active          boolean not null default true,
  created_at     timestamptz not null default now()
);

alter table public.admin_users enable row level security;
-- Sem políticas: nenhum acesso direto pelo navegador. Só service_role.

-- SOFT-DELETE DE PÁGINAS ----------------------------------------------------
-- "Excluir" passa a ser apenas DESABILITAR (só o super admin). A página some do
-- público mas continua no banco e pode ser reativada.
alter table public.pages add column if not exists disabled_at timestamptz;

-- SUPER ADMIN INICIAL -------------------------------------------------------
-- Email: tiagotaz@gmail.com  ·  Senha padrão: devzapp-admin  (TROQUE após entrar)
-- O hash é PBKDF2-SHA256 (100000 iterações) no formato pbkdf2$iter$salt$hash.
insert into public.admin_users (email, name, password_hash, role)
values (
  'tiagotaz@gmail.com',
  'Super Admin',
  'pbkdf2$100000$b7f245a5171d8aec2d4085eabb6a677f$b36706d8830aaf7b4294ff61be4a541413b4949702955af38d0cc9d8f0b10383',
  'super_admin'
)
on conflict (email) do nothing;
