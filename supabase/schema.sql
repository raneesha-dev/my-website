-- =====================================================================
-- NATURACHEM DATABASE (Supabase / PostgreSQL)
-- Run ONCE: Supabase dashboard -> SQL Editor -> paste this whole file -> Run.
-- Safe to run again (uses "if not exists").
-- NOTE: if your project already has a "products" table, this only ADDS
-- the missing columns; it never deletes your data.
-- =====================================================================

-- 1. PRODUCTS (public can read active ones; only admins can change them)
create table if not exists public.products (
  id          text primary key,            -- same ids as site-config.js (nr-01 ...)
  brand       text,
  name        text not null,
  category    text,
  price       integer not null default 0,
  sale_price  integer,                      -- null = no sale
  delivery    integer not null default 250,
  badge       text default '',
  description text default '',
  image       text default '',
  url         text default '',
  active      boolean not null default true,
  updated_at  timestamptz not null default now()
);
alter table public.products add column if not exists brand text;
alter table public.products add column if not exists category text;
alter table public.products add column if not exists sale_price integer;
alter table public.products add column if not exists delivery integer not null default 250;
alter table public.products add column if not exists badge text default '';
alter table public.products add column if not exists description text default '';
alter table public.products add column if not exists url text default '';
alter table public.products add column if not exists active boolean not null default true;
alter table public.products add column if not exists updated_at timestamptz not null default now();

-- 2. MEMBERS (one row per team member; id = their login id from Supabase Auth)
create table if not exists public.members (
  id            uuid primary key references auth.users(id) on delete cascade,
  name          text not null,
  role          text not null default 'member' check (role in ('admin','member')),
  share_percent numeric not null default 100 check (share_percent between 0 and 100), -- % of profit that counts as this member's gain
  created_at    timestamptz not null default now()
);

-- 3. PRODUCT COSTS (what a product costs YOU; admin-only so customers never see it)
create table if not exists public.product_costs (
  product_id text primary key references public.products(id) on delete cascade,
  cost_price integer not null default 0
);

-- 4. SALES (one row per sale a member records)
create table if not exists public.sales (
  id         bigint generated always as identity primary key,
  sold_at    timestamptz not null default now(),
  member_id  uuid not null references public.members(id),
  product_id text references public.products(id),
  product    text not null,                  -- name at time of sale
  qty        integer not null check (qty > 0),
  unit_price integer not null,               -- price each (sale price if any)
  discount   integer not null default 0,     -- discount on PRODUCT price only
  delivery   integer not null default 0,     -- charged separately, not part of profit
  cost_total integer not null default 0,     -- what these items cost you
  note       text default ''
);

-- 5. GAINS per member = (qty*unit_price - discount - cost_total) x share_percent
create or replace view public.member_gains with (security_invoker = true) as
select m.id as member_id, m.name,
       count(s.id)                                              as sales_count,
       coalesce(sum(s.qty*s.unit_price - s.discount),0)         as revenue,
       coalesce(sum(s.cost_total),0)                            as cost,
       coalesce(sum(s.qty*s.unit_price - s.discount - s.cost_total),0)                      as profit,
       round(coalesce(sum(s.qty*s.unit_price - s.discount - s.cost_total),0) * m.share_percent / 100) as gain
from public.members m left join public.sales s on s.member_id = m.id
group by m.id, m.name, m.share_percent;

-- 6. SECURITY (Row Level Security): who may read / write what
create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as
$$ select exists (select 1 from public.members where id = auth.uid() and role = 'admin') $$;

alter table public.products      enable row level security;
alter table public.members       enable row level security;
alter table public.product_costs enable row level security;
alter table public.sales         enable row level security;

drop policy if exists products_read   on public.products;
drop policy if exists products_write  on public.products;
create policy products_read  on public.products for select using (active or public.is_admin());
create policy products_write on public.products for all    using (public.is_admin()) with check (public.is_admin());

drop policy if exists members_read  on public.members;
drop policy if exists members_write on public.members;
create policy members_read  on public.members for select using (id = auth.uid() or public.is_admin());
create policy members_write on public.members for all    using (public.is_admin()) with check (public.is_admin());

drop policy if exists costs_all on public.product_costs;
create policy costs_all on public.product_costs for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists sales_read   on public.sales;
drop policy if exists sales_insert on public.sales;
drop policy if exists sales_admin  on public.sales;
create policy sales_read   on public.sales for select using (member_id = auth.uid() or public.is_admin());
create policy sales_insert on public.sales for insert with check (member_id = auth.uid() or public.is_admin());
create policy sales_admin  on public.sales for update using (public.is_admin()) with check (public.is_admin());

grant select on public.products to anon, authenticated;
grant select on public.member_gains to authenticated;

-- =====================================================================
-- AFTER RUNNING:
-- 1. Supabase -> Authentication -> Users -> "Add user" for each team member (email + password).
-- 2. Make yourself the first admin (replace the email and name):
--      insert into public.members (id, name, role)
--      select id, 'Raneesha', 'admin' from auth.users where email = 'YOUR_EMAIL';
--    Add other members the same way with role 'member' (or add them in the admin page).
-- 3. Open /admin/ on your site, sign in, press "Import products from site-config.js".
-- 4. To make the PUBLIC website read prices from this database, set
--      database.useDatabase: true   in site-config.js  (default is false).
-- =====================================================================

-- 7. ACCESS KEYS (role-based login without email/password)
create table if not exists public.access_keys (
  key           text primary key,
  name          text not null,
  role          text not null default 'member' check (role in ('admin','member')),
  share_percent numeric not null default 100 check (share_percent between 0 and 100),
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);
insert into public.access_keys (key, name, role, share_percent) values
  ('NATURA-ADMIN-2026',  'Admin',       'admin',  100),
  ('NATURA-MEMBER-2026', 'Team Member', 'member', 50)
on conflict (key) do nothing;

-- 8. SITE SETTINGS (banners, WhatsApp numbers, promo bar, brand text — editable from /admin/)
create table if not exists public.site_settings (
  id         text primary key default 'main',
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.access_keys   enable row level security;
alter table public.site_settings enable row level security;
drop policy if exists access_keys_read on public.access_keys;
create policy access_keys_read on public.access_keys for select using (active);
drop policy if exists site_settings_read on public.site_settings;
drop policy if exists site_settings_write on public.site_settings;
create policy site_settings_read  on public.site_settings for select using (true);
create policy site_settings_write on public.site_settings for all using (true) with check (true);
grant select on public.access_keys to anon, authenticated;
grant select, insert, update on public.site_settings to anon, authenticated;
