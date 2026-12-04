-- WellTec3D | Cadastro, teste gratis e licencas
-- Cole no Supabase: SQL Editor > New query > Run.
-- O site acessa estas tabelas somente pelo servidor (chave service_role na Vercel).
-- RLS ligado e sem politicas = ninguem acessa pela chave publica (anon).

create extension if not exists pgcrypto;

create table if not exists public.customers (
  id           uuid primary key default gen_random_uuid(),
  email        text not null unique,
  name         text not null,
  company      text,
  phone        text,
  role         text,
  software     text,
  source       text,
  consent_at   timestamptz,
  verified_at  timestamptz,
  notes        text,
  created_at   timestamptz not null default now()
);

create table if not exists public.login_tokens (
  id           uuid primary key default gen_random_uuid(),
  customer_id  uuid not null references public.customers(id) on delete cascade,
  token_hash   text not null unique,
  expires_at   timestamptz not null,
  used_at      timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists login_tokens_customer_idx on public.login_tokens (customer_id, created_at);

create table if not exists public.licenses (
  id            uuid primary key default gen_random_uuid(),
  customer_id   uuid not null references public.customers(id) on delete cascade,
  product       text not null,
  plan          text not null default 'trial' check (plan in ('trial', 'paid')),
  status        text not null default 'pending' check (status in ('pending', 'active', 'revoked')),
  license_key   text not null unique,
  starts_at     timestamptz,
  expires_at    timestamptz,            -- null = licenca paga vitalicia
  machine_ids   text[] not null default '{}',
  max_machines  int not null default 1,
  last_seen_at  timestamptz,
  notes         text,
  created_at    timestamptz not null default now(),
  unique (customer_id, product)
);
create index if not exists licenses_product_machines_idx on public.licenses using gin (machine_ids);

alter table public.customers    enable row level security;
alter table public.login_tokens enable row level security;
alter table public.licenses     enable row level security;

-- Visao para acompanhar no Table Editor: quem testa o que e quantos dias faltam.
create or replace view public.painel_trials with (security_invoker = true) as
select
  c.name            as cliente,
  c.email,
  c.company         as empresa,
  c.phone           as telefone,
  l.product         as ferramenta,
  l.plan            as plano,
  case
    when l.status = 'revoked' then 'desativada'
    when l.status = 'pending' then 'aguardando e-mail'
    when l.expires_at is not null and l.expires_at <= now() then 'expirada'
    else 'ativa'
  end               as situacao,
  greatest(0, ceil(extract(epoch from (l.expires_at - now())) / 86400))::int as dias_restantes,
  cardinality(l.machine_ids) as maquinas,
  l.last_seen_at    as ultimo_uso,
  l.license_key     as chave,
  l.created_at      as cadastrado_em
from public.licenses l
join public.customers c on c.id = l.customer_id
order by l.created_at desc;

revoke all on public.painel_trials from anon, authenticated;

-- Operacoes manuais uteis (rode trocando o e-mail/ferramenta):
-- Estender teste em 7 dias:
--   update licenses set expires_at = expires_at + interval '7 days'
--   where product = 'arvore-projeto' and customer_id = (select id from customers where email = 'cliente@empresa.com');
-- Converter em licenca paga vitalicia:
--   update licenses set plan = 'paid', expires_at = null, status = 'active'
--   where product = 'arvore-projeto' and customer_id = (select id from customers where email = 'cliente@empresa.com');
-- Liberar troca de computador:
--   update licenses set machine_ids = '{}' where license_key = 'WT3D-XXXX-XXXX-XXXX-XXXX';
