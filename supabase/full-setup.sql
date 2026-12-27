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
-- access_keys has NO public/anon select policy: only service_role (Edge Function) can read it.
drop policy if exists access_keys_read on public.access_keys;
drop policy if exists site_settings_read on public.site_settings;
drop policy if exists site_settings_write on public.site_settings;
create policy site_settings_read  on public.site_settings for select using (true);
-- site_settings writes are restricted to service_role (Edge Function) only.
grant select on public.site_settings to anon, authenticated;

-- =====================================================================
-- 7. ADDITIONAL TABLES (access_keys, site_settings, quiz_leads)
-- =====================================================================
create extension if not exists pgcrypto;

create table if not exists public.access_keys (
  id            uuid primary key default gen_random_uuid(),
  key           text,
  key_hash      text unique,
  name          text not null,
  role          text not null default 'member' check (role in ('admin','member')),
  share_percent numeric not null default 100 check (share_percent between 0 and 100),
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

create table if not exists public.site_settings (
  id         text primary key default 'main',
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.quiz_leads (
  id              bigint generated always as identity primary key,
  whatsapp        text not null,
  skin_type       text default '',
  concern         text default '',
  care_flag       boolean default false,
  recommended     jsonb default '[]'::jsonb,
  language        text default 'en',
  consent         boolean not null default false,
  consent_version text default 'v1',
  source          text default 'skin-guide',
  created_at      timestamptz not null default now()
);

-- =====================================================================
-- NATURACHEM SECURITY HARDENING MIGRATION (Supabase / PostgreSQL)
-- Run in Supabase Dashboard -> SQL Editor -> Paste & Run.
-- =====================================================================

create extension if not exists pgcrypto;

-- 1. Lock down access_keys (NEVER readable/writable by anon or authenticated)
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'access_keys') then
    alter table public.access_keys add column if not exists id uuid default gen_random_uuid();
    alter table public.access_keys add column if not exists key_hash text;

    -- Hash any existing plaintext keys with SHA-256
    update public.access_keys
    set key_hash = encode(digest(key, 'sha256'), 'hex')
    where key_hash is null and key is not null;

    alter table public.access_keys enable row level security;
    drop policy if exists access_keys_deny_all on public.access_keys;
    create policy access_keys_deny_all on public.access_keys for all to anon, authenticated using (false) with check (false);
    revoke all on public.access_keys from anon, authenticated;
  end if;
end $$;

-- 2. Lock down site_settings (public read, admin-only write)
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'site_settings') then
    alter table public.site_settings enable row level security;
    drop policy if exists site_settings_read on public.site_settings;
    drop policy if exists site_settings_write on public.site_settings;
    create policy site_settings_read on public.site_settings for select to anon, authenticated using (true);
    create policy site_settings_write on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
  end if;
end $$;

-- 3. Lock down quiz_leads (anon can insert valid consented leads only, admins can read)
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'quiz_leads') then
    alter table public.quiz_leads enable row level security;
    drop policy if exists quiz_leads_insert on public.quiz_leads;
    drop policy if exists quiz_leads_read on public.quiz_leads;
    create policy quiz_leads_insert on public.quiz_leads
      for insert to anon, authenticated
      with check (consent = true and length(trim(coalesce(whatsapp, ''))) between 8 and 20);
    create policy quiz_leads_read on public.quiz_leads
      for select to authenticated
      using (public.is_admin());
  end if;
end $$;

-- 4. Revoke legacy weak RPC from supabase-setup.sql if present
drop function if exists public.admin_update_product(text, text, text, integer, text);

-- =====================================================================
-- NATURACHEM PRODUCTS SEED / SYNC (Generated from site-config.js)
-- Total products: 287
-- Run in Supabase Dashboard -> SQL Editor -> Paste & Run.
-- Safe to re-run: updates existing rows by id and inserts new ones.
-- =====================================================================

insert into public.products (id, brand, name, category, price, sale_price, delivery, badge, description, image, url, active)
values
  ('nr-01', 'Plum', 'Plum Niacinamide SPF 50', 'sunscreen', 3000, null, 250, 'SPF 50', 'Daily broad-spectrum sun protection enriched with Niacinamide.', 'assets/products/plum-rice-water-niacinamide-2-hybrid-sunscreen-spf-50-pa.jpeg', '', true),
  ('nr-02', 'Plum', 'Plum Green Tea SPF 50', 'sunscreen', 3150, null, 450, 'SPF 50', 'Lightweight antioxidant sunscreen for oily & acne-prone skin.', 'assets/products/plum-green-tea-spf-50-pa-sunscreen.jpeg', '', true),
  ('nr-03', 'Plum', 'Plum Hyaluronic Acid SPF 50', 'sunscreen', 2950, null, 250, 'SPF 50', 'Hydrating SPF 50 formula with no white cast.', 'assets/products/plum-cica-hyaluronic-acid-aqua-light-sunscreen-spf-50-pa.jpeg', '', true),
  ('nr-04', 'Plum', 'Plum Vitamin E SPF 50', 'sunscreen', 3400, null, 450, 'SPF 50', 'Nourishing daily sun protection with Vitamin E.', 'assets/products/plum-squalane-vitamin-e-dewy-bright-sunscreen-spf-50-pa.jpeg', '', true),
  ('nr-05', 'The Derma Co', 'The Derma Co Vitamin C Moisturizer', 'moisturiser', 2750, null, 250, 'Glow', 'Brightening daily moisturizer for radiant, even-toned skin.', 'assets/DermaCo%20brand%20products%20for%20webpage/5%25%20Vitamin%20C%20Oil-Free%20Daily%20Face%20Moisturizer%20for%20Skin%20Radiance%20-%20100g.png', '', true),
  ('nr-06', 'The Derma Co', 'The Derma Co Niacinamide Ceramide Moisturizer', 'moisturiser', 3200, null, 450, 'Barrier Care', 'Repairs skin barrier and locks in lasting hydration.', 'assets/DermaCo%20brand%20products%20for%20webpage/4%25%20Ceramide%20Barrier%20Repair%20Moisturizer%20with%20Ceramide,%20Niacinamide,%20and%20Oxylance%20-%20100gm.png', '', true),
  ('nr-07', 'The Derma Co', 'The Derma Co Salicylic Moisturizer', 'moisturiser', 2750, null, 250, 'Oil Control', 'Lightweight oil-free moisturizer for blemish-prone skin.', 'assets/DermaCo%20brand%20products%20for%20webpage/1%25%20Salicylic%20Acid%20Oil-Free%20Moisturizer%20For%20Face%20with%20Oat%20Extract%20-%2050g.png', '', true),
  ('nr-08', 'Plum', 'Plum Toner', 'daily', 3150, null, 450, '', 'Alcohol-free balancing toner to tighten pores and refresh skin.', 'assets/products/plum-green-tea-alcohol-free-toner-with-glycolic-acid.jpeg', '', true),
  ('nr-09', 'The Derma Co', 'The Derma Co Toner', 'daily', 3350, null, 450, '', 'Clarifying daily toner for smooth, refined skin texture.', '', '', true),
  ('nr-10', 'Minimalist', 'Minimalist Toner', 'daily', 2950, null, 250, '', 'Gentle exfoliating & hydrating PHA toner for daily use.', 'assets/Minimalist%20brand%20products%20for%20webpage/my%20Web%20finel%20images%20(6).png', '', true),
  ('nr-11', 'The Derma Co', 'The Derma Co Oil-Free Face Wash', 'face-wash', 2650, null, 250, 'Cleanser', 'Removes excess sebum without stripping natural moisture.', 'assets/DermaCo%20brand%20products%20for%20webpage/The%20Derma%20Co%20-%20Oil-Free%20Daily%20Face%20Wash%20with%20hyluronic,glycolic.png', '', true),
  ('nr-12', 'The Derma Co', 'The Derma Co 2% Niacinamide Gentle Skin Cleanser', 'cleanser', 3000, null, 250, 'Gentle', 'Soothing daily cleanser for sensitive and dry skin.', 'assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Niacinamide%20Gentle%20Skin%20Cleanser%20for%20Sensitive,%20Dry%20&%20Normal%20Skin%20-%20125%20ml.png', '', true),
  ('nr-13', 'The Derma Co', 'The Derma Co 2% Niacinamide Oily Cleanser', 'cleanser', 3000, null, 250, 'Oily Skin', 'Deep-cleansing formula tailored for oily & combination skin.', 'assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Niacinamide%20Oily%20Skin%20Cleanser%20for%20Sensitive,%20Oily%20&%20Combination%20Skin%20125%20ml%20Non-Irritant%20_%20100%25%20Soap-Free%20_%20Non-Drying%20_%20Gently%20Cleanses%20Makeup.png', '', true),
  ('nr-14', 'Deconstruct', 'Deconstruct Moisturizer', 'moisturiser', 2750, null, 250, '', 'Soothing, non-greasy daily hydration for all skin types.', '', '', true),
  ('nr-15', 'Minimalist', 'Minimalist Marula Oil Moisturizer', 'moisturiser', 2400, null, 250, 'Hydrating', 'Deeply nourishing 5% Marula Oil moisturizer for dry skin.', 'assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Marula%20Oil%2005%25%20Moisturiser.png', '', true),
  ('nr-16', 'Minimalist', 'Minimalist SPF 60 Sunscreen', 'sunscreen', 3700, null, 450, 'SPF 60', 'High-protection broad-spectrum sunscreen with silymarin.', 'assets/Minimalist%20brand%20products%20for%20webpage/my%20Web%20finel%20images%20(5).png', '', true),
  ('nr-17', 'The Derma Co', 'The Derma Co 1% Hyaluronic Long-Lasting Sunscreen', 'sunscreen', 3950, null, 450, 'Bestseller', 'Ultra-lightweight hyaluronic sunscreen with 6-hour protection.', 'assets/DermaCo%20brand%20products%20for%20webpage/1%20hyluronic%20long%20lasting%20sunscreen.png', '', true),
  ('nr-18', 'The Derma Co', 'The Derma Co Hyaluronic Tinted Sunscreen', 'sunscreen', 3750, null, 450, 'Tinted', 'Sheer universal tint with 1% Hyaluronic Acid & SPF 60.', '', '', true),
  ('nr-19', 'Minimalist', 'Minimalist Alpha Serum', 'serum', 3750, null, 450, 'Serum', 'Alpha Arbutin 2% serum for fading dark spots and hyperpigmentation.', '', '', true),
  ('nr-20', 'Minimalist', 'Minimalist Vitamin C Serum', 'serum', 4450, null, 450, 'Bestseller', '10% Vitamin C serum for brighter, firmer, glowing skin.', 'assets/Minimalist%20brand%20products%20for%20webpage/my%20Web%20finel%20images%20(3).png', '', true),
  ('nr-21', 'Plum', 'Plum 10% Vitamin C Serum', 'serum', 3900, null, 450, 'Glow', 'Mandarin-infused 10% Vitamin C serum for daily radiance.', 'assets/products/plum-calendula-10-vitamin-c-barrier-boosting-glow-serum-with-ceramides-hyal.jpeg', '', true),
  ('nr-22', 'Plum', 'Plum Vitamin C 15% Serum', 'serum', 4450, null, 450, 'Intense Glow', 'High-potency 15% Vitamin C serum for stubborn dullness.', 'assets/products/plum-mandarin-vitamin-c-15-glow-boost-serum.jpeg', '', true),
  ('nr-23', 'Plum', 'Plum Niacinamide Serum', 'serum', 4000, null, 450, 'Serum', '10% Niacinamide + Rice Water serum for glass-like skin.', 'assets/products/plum-rice-water-niacinamide-10-serum.jpeg', '', true),
  ('nr-24', 'Minimalist', 'Minimalist Niacinamide Serum 60ml', 'serum', 5100, null, 450, 'Value 60ml', 'Value-size 10% Niacinamide + Zinc serum for pore & oil care.', 'assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Niacinamide%2010%25%20+%20Zinc%20Face%20Serum.png', '', true),
  ('nr-25', 'Minimalist', 'Minimalist Niacinamide Serum 30ml', 'serum', 3750, null, 450, 'Serum', '5% / 10% Niacinamide daily serum for clear, balanced skin.', 'assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Niacinamide%2010%25%20+%20Zinc%20Face%20Serum.png', '', true),
  ('nr-26', 'The Derma Co', 'The Derma Co AHA BHA Serum', 'serum', 3950, null, 450, 'Exfoliant', 'Weekly chemical exfoliant for unclogged pores & smooth texture.', 'assets/DermaCo%20brand%20products%20for%20webpage/15__aha_1__bha_peeling_solution_colored_bg.png', '', true),
  ('nr-27', 'The Derma Co', 'The Derma Co Kojic Acid Serum', 'serum', 3950, null, 450, 'Spot Care', '2% Kojic Acid serum targeting dark spots and pigmentation.', 'assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Kojic%20Acid%20Face%20Serum%20with%201%25%20Alpha%20Arbutin%20&%20Niacinamide%20-%2030%20ml.png', '', true),
  ('nr-28', 'The Derma Co', 'The Derma Co Vitamin C Serum', 'serum', 4500, null, 450, 'Glow', '10% Vitamin C + Niacinamide serum for luminous skin.', 'assets/DermaCo%20brand%20products%20for%20webpage/10%25%20Vitamin%20C%20Face%20Serum%20with%205%25%20Niacinamide%20&%20Hyaluronic%20Acid%20-%2030ml.png', '', true),
  ('nr-29', 'Plum', 'Plum Green Tea Face Wash', 'face-wash', 2000, null, 250, 'Cleanser', 'Gentle foaming cleanser with green tea extracts for clear skin.', 'assets/products/plum-green-tea-pore-cleansing-face-wash-with-glycolic-acid.jpeg', '', true),
  ('nr-30', 'Plum', 'Plum Niacinamide Face Wash', 'face-wash', 2400, null, 250, 'Cleanser', 'Brightening rice water & niacinamide daily face wash.', 'assets/products/plum-rice-water-niacinamide-2-simply-bright-face-wash.jpeg', '', true),
  ('nr-31', 'Plum', 'Plum Saffron Face Wash', 'face-wash', 2400, null, 250, 'Cleanser', 'Glow-boosting saffron & papaya gentle face wash.', 'assets/products/plum-saffron-papaya-glow-bright-face-wash.jpeg', '', true),
  ('nr-32', 'The Derma Co', 'The Derma Co Salicylic Face Serum', 'serum', 3550, null, 450, 'Acne Care', '2% Salicylic Acid serum for active acne and blackheads.', 'assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Salicylic%20Acid%20Face%20Serum%20for%20Active%20Acne%20-%2030ml.png', '', true),
  ('nr-33', 'The Derma Co', 'The Derma Co Niacinamide Face Serum', 'serum', 3550, null, 450, 'Serum', '10% Niacinamide serum for acne marks and oil control.', 'assets/DermaCo%20brand%20products%20for%20webpage/The%20Derma%20Co%20-%205%25%20Niacinamide%20Daily%20Face%20Serum%20(30%20ml).png', '', true),
  ('nr-34', 'Chemist at Play', 'Chemist at Play Salicylic Face Serum', 'serum', 2450, null, 250, 'Acne Care', 'Gentle salicylic acid serum to decongest pores.', '', '', true),
  ('nr-35', 'Plix', 'Plix Apple Cider', 'wellness', 2550, null, 250, 'Wellness', 'Effervescent Apple Cider Vinegar for daily wellness & glow.', '', '', true),
  ('nr-36', 'Cetaphil', 'Cetaphil Oily Cleanser', 'cleanser', 3800, null, 450, 'Dermatologist', 'Low-foaming gentle cleanser for oily and sensitive skin.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Oily%20Skin%20Cleanser%20%E2%80%93%20236ml.png', '', true),
  ('nr-37', 'Cetaphil', 'Cetaphil Moisturizing Lotion', 'moisturiser', 3500, null, 450, 'Body & Face', 'Lightweight everyday lotion for long-lasting skin comfort.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Moisturizing%20Lotion%20100ml.png', '', true),
  ('nr-38', 'Cetaphil', 'Cetaphil Moisturizing Cream', 'moisturiser', 3700, null, 450, 'Rich Moisture', 'Intense barrier-restoring cream for dry to very dry skin.', 'assets/Cetephil%20Brand%20products%20for%20webpage/CETAPHIL%20MOISTURISING%20CREAM%2080g.png', '', true),
  ('nr-39', 'Lotus', 'Lotus Papaya Blemish Cream', 'daily', 3350, null, 450, 'Herbal', 'Anti-blemish herbal cream with papaya extracts.', '', '', true),
  ('nr-40', 'Lotus', 'Lotus Niacinamide Gel Cream', 'daily', 3350, null, 450, 'Gel Cream', 'Cooling niacinamide gel cream for radiant hydration.', '', '', true),
  ('nr-41', 'Lotus', 'Lotus Night Cream 40g', 'daily', 2850, null, 250, 'Night Care', 'Nourishing overnight repair cream (40g).', '', '', true),
  ('nr-42', 'Lotus', 'Lotus Niacinamide Gel Cream 35g', 'daily', 2550, null, 250, '35g', 'Travel-friendly 35g brightening niacinamide gel cream.', '', '', true),
  ('nr-43', 'Olay', 'Olay Day Cream', 'daily', 2300, null, 250, 'Day Care', 'Classic daily moisturizing cream for soft, smooth skin.', 'assets/products/olay-total-effects-7-in-one-day-cream-normal-spf-15.jpeg', '', true),
  ('nr-44', 'Olay', 'Olay Night Cream', 'daily', 2300, null, 250, 'Night Care', 'Restorative night cream for overnight skin renewal.', 'assets/products/olay-regenerist-micro-sculpting-cream-night.jpeg', '', true),
  ('nr-45', 'Bare Anatomy', 'Bare Anatomy Hair Growth Serum', 'hair', 3750, null, 450, 'Hair Care', 'Concentrated scalp serum to reduce hair fall and boost density.', '', '', true),
  ('nr-46', 'Minimalist', 'Minimalist Lip Balm', 'lip', 2150, null, 250, '', 'Lip balm from Minimalist.', 'assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Lip%20balm%20spf%2030.png', '', true),
  ('nr-47', 'The Derma Co', 'The Derma Co Lip Balm', 'lip', 2300, null, 250, '', 'Lip balm from The Derma Co.', 'assets/DermaCo%20brand%20products%20for%20webpage/1%20kojic%20acid%20lip%20balm.png', '', true),
  ('nr-48', 'Nature’s Secret', 'Nature''s Secret Aloe Vera Gel', 'daily', 1450, null, 250, 'Natural', 'Soothing herbal aloe vera gel for daily hydration.', '', '', true),
  ('nr-49', 'Nature’s Secret', 'Nature''s Secret Carrot Face Wash', 'face-wash', 1250, null, 250, 'Herbal', 'Gentle brightening carrot & herbal face wash.', '', '', true),
  ('nr-50', 'Dr. Rashel', 'Dr. Rashel Vitamin C Face Serum', 'serum', 2200, null, 250, 'Bestseller', 'Brightening Vitamin C serum for radiant, even-toned skin.', '', '', true),
  ('nr-51', 'Dr. Rashel', 'Dr. Rashel Hyaluronic Acid Serum', 'serum', 2450, null, 250, 'Hydrating', 'Deep-hydrating hyaluronic acid serum for plump skin.', '', '', true),
  ('nr-52', 'Aroma Magic', 'Aroma Magic - White Tea & Chamomile Face Wash (100 ml)', 'face-wash', 2150, null, 250, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: White Tea Extract, Chamomile.', '', '', true),
  ('nr-53', 'Bare Anatomy', 'Bare Anatomy - Anti-Dandruff Shampoo Salicylic Acid/Biotin (2', 'hair', 3400, null, 450, 'Anti-Dandruff', 'Cleanses scalp gently. Lifts flakes and soothes an itchy scalp. Key ingredients: Salicylic Acid, Biotin.', '', '', true),
  ('nr-54', 'Aroma Magic', 'Blossom Kochhar Aroma Magic - Reviving Oxy Pack (100 g)', 'daily', 2150, null, 250, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Hydrating Actives, Soothing Extracts.', '', '', true),
  ('nr-55', 'Cetaphil', 'Cetaphil - Gentle Skin Cleanser', 'cleanser', 3450, null, 450, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Niacinamide, Panthenol.', 'assets/Cetephil%20Brand%20products%20for%20webpage/CETAPHIL%20GENTLE%20SKIN%20CLEANSER%20125ml.png', '', true),
  ('nr-56', 'Cetaphil', 'Cetaphil - Moisturising Lotion (Pump) (236 ml)', 'moisturiser', 6400, null, 450, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Niacinamide, Panthenol.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Moisturising%20Lotion%20236ml.png', '', true),
  ('nr-57', 'Chemist at Play', 'Chemist at Play - 1% Salicylic Acid+1% Zinc PCA Acne Control', 'daily', 2600, null, 250, 'Acne & Pimple', 'Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid, Zinc PCA.', '', '', true),
  ('nr-58', 'Chemist at Play', 'Chemist at Play - 2% Salicylic Acid+1% Zinc PCA+Ceramides Acn', 'daily', 2450, null, 250, 'Acne & Pimple', 'Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid, Zinc PCA, Ceramides.', '', '', true),
  ('nr-59', 'Chemist at Play', 'Chemist at Play - 5% AHAs+Vitamin C Underarm Roll-On (Aqua Fragrance, 40 ml)', 'bath-body', 2850, null, 250, 'Dark Spots', 'Gently exfoliates underarms, controls odor, and evens dark patches. Key ingredients: AHAs, Vitamin C.', '', '', true),
  ('nr-60', 'Chemist at Play', 'Chemist at Play - 5% AHAs+Vitamin C Underarm Roll-On (Fragran', 'bath-body', 2000, null, 250, 'Dark Spots', 'Gently exfoliates underarms, controls odor, and evens dark patches. Key ingredients: AHAs, Vitamin C.', '', '', true),
  ('nr-61', 'Deconstruct', 'Deconstruct SPF 50', 'sunscreen', 2950, null, 250, 'SPF 50', 'Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Broad-Spectrum UV Filters, Glycerin.', '', '', true),
  ('nr-62', 'Dabur Vatika', 'Dabur Vatika - Almond/Honey Moisture Treatment Shampoo (400 ml)', 'hair', 2650, null, 250, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Sweet Almond Oil, Honey.', '', '', true),
  ('nr-63', 'Dabur Vatika', 'Dabur Vatika - Cactus Enriched Hair Oil / Almond Hair Oil (200 ml)', 'hair', 2150, null, 250, 'Hairfall', 'Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Cactus Extract, Sweet Almond Oil.', '', '', true),
  ('nr-64', 'Dabur Vatika', 'Dabur Vatika - Coconut Enriched Hair Oil / Rosemary (200 ml)', 'hair', 2150, null, 250, 'Hairfall', 'Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Rosemary Extract, Coconut Oil, Rose Water.', '', '', true),
  ('nr-65', 'Dabur Vatika', 'Dabur Vatika - Coconut/Castor Volume/Thickness Shampoo (400 ml)', 'hair', 1700, null, 250, 'Hairfall', 'Cleanses scalp gently. Strengthens strands from the root to reduce breakage. Key ingredients: Coconut Oil, Castor Oil.', '', '', true),
  ('nr-66', 'Dabur Vatika', 'Dabur Vatika - Garlic Enriched Hair Oil (200 ml)', 'hair', 2800, null, 250, 'Hairfall', 'Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Garlic Extract.', '', '', true),
  ('nr-67', 'Dabur Vatika', 'Dabur Vatika - Hot Oil Hair Mask / Olive Hair Treatment (500 g)', 'hair', 2450, null, 250, 'Dry & Dull', 'Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Olive Oil.', '', '', true),
  ('nr-68', 'Dabur Vatika', 'Dabur Vatika - Mexican Avocado Enriched Hair Oil (200 ml)', 'hair', 2150, null, 250, 'Dry & Dull', 'Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Avocado Oil.', '', '', true),
  ('nr-69', 'Dabur Vatika', 'Dabur Vatika - Naturals Shampoo (Garlic Repair / Dandruff Gua', 'hair', 2300, null, 250, 'Anti-Dandruff', 'Cleanses scalp gently. Lifts flakes and soothes an itchy scalp. Key ingredients: Garlic Extract.', '', '', true),
  ('nr-70', 'Bare Anatomy', 'Bare Anatomy Hair Growth Spray', 'hair', 3450, null, 450, 'Hair Care', 'Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Conditioning Agents, Botanical Oils.', '', '', true),
  ('nr-71', 'Dabur Vatika', 'Dabur Vatika - Almond / Honey Moisture Treatment Shampoo (200 ml)', 'hair', 1700, null, 250, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Sweet Almond Oil, Honey.', '', '', true),
  ('nr-72', 'Vaseline', 'Vaseline - Gluta-Hya Serum Burst Lotion - Dewy Radiance (Pink)', 'bath-body', 4300, null, 450, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glutathione, Hyaluron.', 'assets/products/vaseline-healthy-bright-gluta-hya-serum-burst-lotion-dewy-radiance-glutaglo.jpeg', '', true),
  ('nr-73', 'Vaseline', 'Vaseline - Gluta-Hya Serum Burst Lotion - Flawless Bright (Gold)', 'bath-body', 4300, null, 450, 'Uneven Tone', 'Locks in all-day body moisture. Brightens dull skin and helps even out tone. Key ingredients: Glutathione, Hyaluron.', 'assets/products/vaseline-healthy-bright-gluta-hya-serum-burst-uv-lotion-flawless-bright-glu.jpeg', '', true),
  ('nr-74', 'Vaseline', 'Vaseline - Intensive Care Deep Restore / Aloe Soothe Lotion', 'bath-body', 1350, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Aloe Vera.', 'assets/products/vaseline-intensive-care-aloe-soothe-pro-ceramide-deep-restore-pro-ceramide-.jpeg', '', true),
  ('nr-75', 'WishCare', 'WishCare - Niacinamide Oil Balance Fluid Sunscreen SPF 50+ PA', 'sunscreen', 3450, null, 450, 'SPF 50', 'Protects against UVA/UVB rays. Balances excess sebum and keeps shine in check. Key ingredients: Niacinamide.', 'assets/products/wishcare-niacinamide-oil-balance-fluid-sunscreen-spf-50-pa-oats-extract-zin.jpeg', '', true),
  ('nr-76', 'YC (Yoko)', 'YC (Yoko) - Whitening Face Wash - Lemon (100 ml)', 'face-wash', 1600, null, 250, 'Uneven Tone', 'Brightens dull skin and helps even out tone. Key ingredients: Lemon Extract.', 'assets/products/yc-whitening-face-wash-lemon-extract-acne.jpeg', '', true),
  ('nr-77', 'YC (Yoko)', 'YC (Yoko) - Whitening Face Wash - Neem / Mint (100 ml)', 'face-wash', 1600, null, 250, 'Acne & Pimple', 'Clears clogged pores and calms active breakouts. Key ingredients: Neem Extract, Mint Extract.', 'assets/products/yc-yoko-whitening-face-wash-neem-mint.jpeg', '', true),
  ('nr-78', 'YC (Yoko)', 'YC (Yoko) - Whitening Face Wash - Vitamin C (100 ml)', 'face-wash', 1600, null, 250, 'Uneven Tone', 'Brightens dull skin and helps even out tone. Key ingredients: Vitamin C.', 'assets/products/yc-whitening-face-wash-vitamin-c.jpeg', '', true),
  ('nr-79', 'Dove', 'Dove Soap', 'bath-body', 850, null, 250, 'Dry & Dull', 'Cleanses body skin without stripping natural moisture. Key ingredients: Glycerin, Skin Softeners.', '', '', true),
  ('nr-80', 'Kojie', 'Kojie Soap', 'bath-body', 1150, null, 250, 'Dark Spots', 'Cleanses body skin without stripping natural moisture. Key ingredients: Kojic Acid.', '', '', true),
  ('nr-81', 'Dr. Rashel', 'Dr. Rashel Whitening Fade Soap', 'bath-body', 1550, null, 250, 'Dark Spots', 'Cleanses body skin without stripping natural moisture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/dr-rashel-white-skin-whitening-fade-soap-arbutin-niacinamide.jpeg', '', true),
  ('nr-82', 'Lafresh', 'Lafresh Hair Removal Cream', 'bath-body', 1600, null, 250, 'Dry & Dull', 'Removes unwanted body hair quickly and leaves skin smooth. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/lafresh-hair-removal-cream-with-rose-5-minutes.jpeg', '', true),
  ('nr-83', 'Lotus', 'Lotus Herbals Night Cream (60 g)', 'moisturiser', 3400, null, 450, 'Night Care', 'Smooths fine lines and supports firmer-looking skin. Key ingredients: Glycerin, Emollients.', '', '', true),
  ('nr-84', 'Lotus', 'Lotus Herbals Day Cream (60 g)', 'moisturiser', 3400, null, 450, 'Day Care', 'Brightens dull skin and helps even out tone. Key ingredients: Glycerin, Emollients.', '', '', true),
  ('nr-85', 'Lotus', 'Lotus Herbals Papaya Cream', 'moisturiser', 3400, null, 450, 'Uneven Tone', 'Brightens dull skin and helps even out tone. Key ingredients: Papaya Extract.', '', '', true),
  ('nr-86', 'Dove', 'Dove Body Lotion - Invigorating Care', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', '', '', true),
  ('nr-87', 'Dove', 'Dove Body Lotion - Glowing Care', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/dove-body-love-glowing-care-lotion.png', '', true),
  ('nr-88', 'Dove', 'Dove Body Lotion - Radiant Glow', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/dove-body-love-care-radiant-glow-body-lotion.png', '', true),
  ('nr-89', 'Dove', 'Dove Body Lotion - Restoring Care', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/dove-body-love-restoring-care-lotion.png', '', true),
  ('nr-90', 'Dove', 'Dove Body Lotion - Essential Care', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/dove-body-love-essential-care-body-lotion.png', '', true),
  ('nr-91', 'Dove', 'Dove Color Protect Shampoo', 'hair', 2650, null, 250, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.', 'assets/products/dove-damage-therapy-colour-protect-shampoo.png', '', true),
  ('nr-92', 'Dove', 'Dove Nourishing Oil Care Shampoo', 'hair', 2650, null, 250, 'Dry & Dull', 'Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.', 'assets/products/dove-nourishing-oil-care-shampoo.png', '', true),
  ('nr-93', 'Dove', 'Dove Daily Care Shampoo', 'hair', 2650, null, 250, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.', 'assets/products/dove-damage-therapy-daily-moisture-shampoo.png', '', true),
  ('nr-94', 'Nivea', 'Nivea Cocoa Nourish Body Lotion', 'bath-body', 3350, null, 450, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Cocoa Butter.', 'assets/products/nivea-cocoa-nourish-body-lotion.png', '', true),
  ('nr-95', 'Nivea', 'Nivea Express Hydration Body Lotion', 'bath-body', 3350, null, 450, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/nivea-express-hydration-body-lotion.png', '', true),
  ('nr-96', 'Nivea', 'Nivea Q10 Firming Body Lotion', 'bath-body', 3500, null, 450, 'Fine Lines', 'Locks in all-day body moisture. Smooths fine lines and supports firmer-looking skin. Key ingredients: Coenzyme Q10.', 'assets/products/nivea-body-milk-straffend-q10-vitamin-c-kollagen-boost-komplex.jpeg', '', true),
  ('nr-97', 'St. Ives', 'St. Ives Softening Body Lotion', 'bath-body', 4450, null, 450, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/st-ives-softening-body-lotion.png', '', true),
  ('nr-98', 'St. Ives', 'St. Ives Smoothing Body Lotion', 'bath-body', 4450, null, 450, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/st-ives-smoothing-rose-water-aloe-vera-body-lotion.jpeg', '', true),
  ('nr-99', 'Dabur Vatika', 'Dabur Vatika - Olive Enriched Hair Oil (Nourish/Protect) (200', 'hair', 2150, null, 250, 'Dry & Dull', 'Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Olive Oil.', '', '', true),
  ('nr-100', 'Dot & Key', 'Dot & Key SPF 50+ PA++++', 'sunscreen', 3500, null, 450, 'SPF 50', 'Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Broad-Spectrum UV Filters, Glycerin.', '', '', true),
  ('nr-101', 'Dot & Key', 'Dot & Key - Vitamin C+E Super Bright Sunscreen Water-Light Flui', 'sunscreen', 3500, null, 450, 'Uneven Tone', 'Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Vitamin C.', '', '', true),
  ('nr-102', 'Dove', 'Dove - Beauty Bar Soap (Original, Pink & Shea Butter)', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Cleanses body skin without stripping natural moisture. Key ingredients: Shea Butter.', 'assets/products/dove-refreshing-beauty-cream-bar-cucumber-green-tea-scent-pink-rosa-beauty-.jpeg', '', true),
  ('nr-103', 'Dove', 'Dove - Body Love Body Lotion - Care+Radiant Glow (Pink) (400 ml)', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/dove-body-love-care-radiant-glow-body-lotion.png', '', true),
  ('nr-104', 'Dove', 'Dove - Body Love Body Lotion - Essential Care (Blue) (400 ml)', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/dove-body-love-essential-care-body-lotion.png', '', true),
  ('nr-105', 'Dove', 'Dove - Body Love Body Lotion - Glowing Care Lotus (Purple) (4', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/dove-body-love-glowing-care-lotion.png', '', true),
  ('nr-106', 'Dove', 'Dove - Body Love Body Lotion - Invigorating Care Avocado (Gre', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Avocado Oil.', '', '', true),
  ('nr-107', 'Dove', 'Dove - Body Love Body Lotion - Restoring Care Coconut (Brown)', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Coconut Oil.', 'assets/products/dove-body-love-restoring-care-lotion.png', '', true),
  ('nr-108', 'Dove', 'Dove - Body Wash (Deep Moisture, Gentle Exfoliate, Sensitive,', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Cleanses body skin without stripping natural moisture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/dove-invigorate-body-wash.png', '', true),
  ('nr-109', 'Dove', 'Dove - Refreshing Beauty Cream Bar (Cucumber/Green Tea) (135 g)', 'bath-body', 2650, null, 250, 'Dry & Dull', 'Cleanses body skin without stripping natural moisture. Key ingredients: Green Tea Extract, Cucumber Extract.', 'assets/products/dove-refreshing-beauty-cream-bar-cucumber-green-tea-scent-pink-rosa-beauty-.jpeg', '', true),
  ('nr-110', 'Dr. Rashel', 'Dr. Rashel - 24K Gold Anti-Aging Face Wash (100 g)', 'face-wash', 1850, null, 250, 'Fine Lines', 'Smooths fine lines and supports firmer-looking skin. Key ingredients: 24K Gold.', '', '', true),
  ('nr-111', 'Dr. Rashel', 'Dr. Rashel - Aloe Vera Pore Refining Face Wash (100 g)', 'face-wash', 1850, null, 250, 'Open Pores', 'Refines pore appearance and smooths rough texture. Key ingredients: Aloe Vera.', '', '', true),
  ('nr-112', 'Dr. Rashel', 'Dr. Rashel - Arbutin / Even Tone Face Wash (100 g)', 'face-wash', 1850, null, 250, 'Uneven Tone', 'Brightens dull skin and helps even out tone. Key ingredients: Arbutin.', '', '', true),
  ('nr-113', 'Dr. Rashel', 'Dr. Rashel - Black Charcoal Purifying Face Wash (100 g)', 'face-wash', 1850, null, 250, 'Open Pores', 'Refines pore appearance and smooths rough texture. Key ingredients: Activated Charcoal.', '', '', true),
  ('nr-114', 'Dr. Rashel', 'Dr. Rashel - Hyaluronic Acid Moisturizing Face Wash (100 g)', 'face-wash', 1850, null, 250, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Hyaluronic Acid.', '', '', true),
  ('nr-115', 'Dr. Rashel', 'Dr. Rashel - Salicylic Acid Renewal Face Wash (100 g)', 'face-wash', 1850, null, 250, 'Acne & Pimple', 'Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid.', '', '', true),
  ('nr-116', 'Dr. Rashel', 'Dr. Rashel - Vitamin C Brightening Face Wash (100 g)', 'face-wash', 1900, null, 250, 'Uneven Tone', 'Brightens dull skin and helps even out tone. Key ingredients: Vitamin C.', '', '', true),
  ('nr-117', 'Garnier', 'Garnier Body - Bright Complete Vitamin C Body Serum Lotion (4', 'bath-body', 3850, null, 450, 'Uneven Tone', 'Locks in all-day body moisture. Brightens dull skin and helps even out tone. Key ingredients: Vitamin C.', 'assets/products/garnier-skin-naturals-bright-complete-vitamin-c-body-serum-lotion-2x-vitami.jpeg', '', true),
  ('nr-118', 'Garnier', 'Garnier Skin Naturals - Bright Complete Vitamin C Booster Ser', 'serum', 3950, null, 450, 'Dark Spots', 'Fades dark spots and post-blemish marks gradually. Key ingredients: Vitamin C.', 'assets/products/garnier-skin-naturals-bright-complete-vitamin-c-booster-serum-30x-vitamin-c.jpeg', '', true),
  ('nr-119', 'Garnier', 'Garnier Skin Naturals - Bright Complete Vitamin C Face Wash', 'face-wash', 2050, null, 250, 'Uneven Tone', 'Brightens dull skin and helps even out tone. Key ingredients: Vitamin C.', '', '', true),
  ('nr-120', 'Garnier', 'Garnier Skin Naturals - Micellar Cleansing Water (Pink/Yellow', 'cleanser', 3100, null, 450, 'Oiliness', 'Balances excess sebum and keeps shine in check. Key ingredients: Mild Surfactants, Glycerin.', 'assets/products/garnier-skin-naturals-micellar-cleansing-water-all-in-1-vitamin-c.jpeg', '', true),
  ('nr-121', 'Garnier', 'Garnier Skin Naturals - Super UV Invisible Serum Sunscreen SP', 'sunscreen', 2650, null, 250, 'Uneven Tone', 'Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Broad-Spectrum UV Filters, Glycerin.', 'assets/products/garnier-skin-naturals-super-uv-invisible-serum-sunscreen-spf-50-with-vitami.jpeg', '', true),
  ('nr-122', 'Head & Shoulders', 'Head/Shoulders - Classic Clean / Smooth/Silky / Charcoal Deto', 'hair', 2450, null, 250, 'Anti-Dandruff', 'Cleanses scalp gently. Lifts flakes and soothes an itchy scalp. Key ingredients: Activated Charcoal.', 'assets/products/head-shoulders-anti-dandruff-shampoo-classic-clean-smooth-silky-oxygenated-.jpeg', '', true),
  ('nr-123', 'Himalaya Herbals', 'Himalaya Herbals - Natural Glow Kesar Face Cream / Face Wash (50 ml)', 'daily', 1100, null, 250, 'Uneven Tone', 'Brightens dull skin and helps even out tone. Key ingredients: Saffron (Kesar).', '', '', true),
  ('nr-124', 'Himalaya Herbals', 'Himalaya Herbals - Natural Glow Kesar Face Cream / Face Wash (100 ml)', 'daily', 1850, null, 250, 'Uneven Tone', 'Brightens dull skin and helps even out tone. Key ingredients: Saffron (Kesar).', '', '', true),
  ('nr-125', 'Johnson''s Baby', 'Johnson''s Baby - Baby Shampoo', 'hair', 1850, null, 250, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.', 'assets/products/johnson-s-baby-shampoo-0-parabens-dyes-sulfates-phthalates.jpeg', '', true),
  ('nr-126', 'Junsui', 'Junsui - Face Wash - Oil Control Charcoal (100 ml)', 'face-wash', 1700, null, 250, 'Oiliness', 'Balances excess sebum and keeps shine in check. Key ingredients: Activated Charcoal.', '', '', true),
  ('nr-127', 'Junsui', 'Junsui - Face Washes', 'face-wash', 1700, null, 250, 'Oiliness', 'Balances excess sebum and keeps shine in check. Key ingredients: Gentle Cleansing Agents, Glycerin.', '', '', true),
  ('nr-128', 'Junsui', 'Junsui - Face Wash - Whitening / Anti-Acne (100 ml)', 'face-wash', 1700, null, 250, 'Acne & Pimple', 'Clears clogged pores and calms active breakouts. Key ingredients: Gentle Cleansing Agents, Glycerin.', 'assets/products/junsui-naturals-face-wash-with-whitening-ice-cool-pimple-fighting.jpeg', '', true),
  ('nr-129', 'L''Oréal Paris', 'L''Oréal Paris (Elvive) - Color Protect / Color Vibrancy Shamp', 'hair', 3800, null, 450, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.', 'assets/products/l-oreal-paris-elvive-colour-protect-colour-protecting-shampoo-color-vibranc.jpeg', '', true),
  ('nr-130', 'L''Oréal Paris', 'L''Oréal Paris (Elvive) - Dream Lengths Shampoo & Conditioner', 'hair', 3800, null, 450, 'Hairfall', 'Deeply conditions dry strands, cuts frizz, and boosts shine. Key ingredients: Conditioning Agents, Botanical Oils.', 'assets/products/l-oreal-paris-elvive-dream-lengths-restoring-shampoo-super-detangling-condi.jpeg', '', true),
  ('nr-131', 'L''Oréal Paris', 'L''Oréal Paris (Elvive) - Hyaluron Moisture 72H Rehydr. Shampo', 'hair', 3800, null, 450, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Hyaluronic Acid.', 'assets/products/l-oreal-paris-elvive-hyaluron-moisture-72h-moisture-filling-shampoo-dehydra.jpeg', '', true),
  ('nr-132', 'L''Oréal Paris', 'L''Oréal Paris (Elvive) - Total Repair 5 Shampoo & Conditioner', 'hair', 3800, null, 450, 'Hairfall', 'Deeply conditions dry strands, cuts frizz, and boosts shine. Key ingredients: Conditioning Agents, Botanical Oils.', 'assets/products/l-oreal-paris-elvive-total-repair-5-repairing-shampoo-repairing-conditioner.jpeg', '', true),
  ('nr-133', 'L''Oréal Professionnel', 'L''Oréal Professionnel - Série Expert Absolut Repair Shampoo (', 'hair', 6700, null, 450, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.', '', '', true),
  ('nr-134', 'L''Oréal Professionnel', 'L''Oréal Professionnel - Série Expert Liss Unlimited Shampoo (', 'hair', 6200, null, 450, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.', '', '', true),
  ('nr-135', 'L''Oréal Professionnel', 'L''Oréal Professionnel - Série Expert Scalp Advanced Shampoo (', 'hair', 7200, null, 450, 'Anti-Dandruff', 'Cleanses scalp gently. Lifts flakes and soothes an itchy scalp. Key ingredients: Conditioning Agents, Botanical Oils.', '', '', true),
  ('nr-136', 'L''Oréal Professionnel', 'L''Oréal Professionnel - Série Expert Vitamino Color Shampoo (', 'hair', 6700, null, 450, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.', '', '', true),
  ('nr-137', 'Mamaearth', 'Mamaearth - Beetroot Hydraful Face Wash (100 ml)', 'face-wash', 2100, null, 250, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Beetroot Extract.', 'assets/products/mamaearth-beetroot-hydraful-face-wash-with-beetroot-hyaluronic-acid.jpeg', '', true),
  ('nr-138', 'Mamaearth', 'Mamaearth - Multani Mitti Oil Balance Face Wash (100 ml)', 'face-wash', 2100, null, 250, 'Oiliness', 'Balances excess sebum and keeps shine in check. Key ingredients: Multani Mitti Clay.', 'assets/products/mamaearth-multani-mitti-face-wash-with-multani-mitti-bulgarian-rose.jpeg', '', true),
  ('nr-139', 'Mamaearth', 'Mamaearth - Onion Hair Fall Control Conditioner (250 ml)', 'hair', 3450, null, 450, 'Hair Care', 'Deeply conditions dry strands, cuts frizz, and boosts shine. Key ingredients: Onion Extract.', 'assets/products/mamaearth-onion-conditioner-with-onion-coconut.jpeg', '', true),
  ('nr-140', 'Mamaearth', 'Mamaearth - Onion Hair Fall Control Shampoo (250 ml)', 'hair', 3450, null, 450, 'Hair Care', 'Cleanses scalp gently. Strengthens strands from the root to reduce breakage. Key ingredients: Onion Extract.', 'assets/products/mamaearth-onion-shampoo-with-onion-plant-keratin.jpeg', '', true),
  ('nr-141', 'Mamaearth', 'Mamaearth - Onion Hair Oil with Onion Oil & Redensyl (100 ml)', 'hair', 2700, null, 250, 'Hairfall', 'Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Redensyl, Onion Extract.', 'assets/products/mamaearth-onion-hair-oil-with-onion-oil-redensyl.jpeg', '', true),
  ('nr-142', 'Mamaearth', 'Mamaearth - Rice Dewy Bright Face Wash (100 ml)', 'face-wash', 2100, null, 250, 'Uneven Tone', 'Brightens dull skin and helps even out tone. Key ingredients: Rice Extract.', 'assets/products/mamaearth-rice-dewy-bright-face-wash-with-rice-water-niacinamide.jpeg', '', true),
  ('nr-143', 'Mamaearth', 'Mamaearth - Rosemary Hair Growth Oil Rosemary/Methi Dana (150', 'hair', 3000, null, 250, 'Hair Care', 'Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Rosemary Extract, Fenugreek (Methi Dana), Rose Water.', '', '', true),
  ('nr-144', 'Minimalist', 'Minimalist - Aquaporin Booster 05% Cleanser (100 ml)', 'cleanser', 2550, null, 250, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Glyceryl Glucoside (Aquaporin Booster).', 'assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Aquaporin%20Booster%2005%25%20Cleanser.png', '', true),
  ('nr-145', 'Himalaya', 'Himalaya Face Cream', 'moisturiser', 2650, null, 250, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Emollients.', 'assets/products/himalaya-natural-glow-kesar-face-cream-natural-glow-kesar-face-wash.jpeg', '', true),
  ('nr-146', 'Minimalist', 'Minimalist - Retinol 0.3% Face Serum (30 ml)', 'serum', 3800, null, 450, 'Fine Lines', 'Smooths fine lines and supports firmer-looking skin. Key ingredients: Retinol.', 'assets/Minimalist%20brand%20products%20for%20webpage/my%20Web%20finel%20images.png', '', true),
  ('nr-147', 'Nivea', 'Nivea - Express Hydration Body Lotion (Light Blue) (400 ml)', 'bath-body', 3500, null, 450, 'Dry & Dull', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.', 'assets/products/nivea-express-hydration-body-lotion.png', '', true),
  ('nr-148', 'Nivea', 'Nivea - Q10 Firming Body Lotion (400 ml)', 'bath-body', 3500, null, 450, 'Fine Lines', 'Locks in all-day body moisture. Smooths fine lines and supports firmer-looking skin. Key ingredients: Coenzyme Q10.', 'assets/products/nivea-body-milk-straffend-q10-vitamin-c-kollagen-boost-komplex.jpeg', '', true),
  ('nr-149', 'Plix', 'Plix - Neem Anti-Dandruff Advanced Hair Oil (100 ml)', 'hair', 2900, null, 250, 'Anti-Dandruff', 'Nourishes scalp and lengths. Lifts flakes and soothes an itchy scalp. Key ingredients: Neem Extract.', 'assets/products/plix-neem-anti-dandruff-advanced-hair-serum.jpeg', '', true),
  ('nr-150', 'Plix', 'Plix - Rosemary Hair Growth Advanced Hair Spray (100 ml)', 'hair', 2150, null, 250, 'Hair Care', 'Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Rosemary Extract, Rose Water.', '', '', true),
  ('nr-151', 'Plum', 'Plum - Bulgarian Rose/Hyaluronic Acid Dew-It-Light Gel Moisturizer', 'moisturiser', 3450, null, 450, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Hyaluronic Acid, Rose Water.', 'assets/products/plum-bulgarian-rose-hyaluronic-acid-1-dew-it-light-gel-cream.jpeg', '', true),
  ('nr-152', 'Plum', 'Plum - CeraSense Moisturizing Crème with Acai & NMF (50 g)', 'moisturiser', 3450, null, 450, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Ceramides, Acai Extract.', '', '', true),
  ('nr-153', 'Plum', 'Plum - Mandarin & Vitamin C Glow Boost Toner (100 ml)', 'daily', 3100, null, 450, 'Uneven Tone', 'Brightens dull skin and helps even out tone. Key ingredients: Vitamin C, Mandarin Vitamin C.', '', '', true),
  ('nr-154', 'Plum', 'Plum - Rice Water & Niacinamide Clear Moisture Gel Cream (50 g)', 'moisturiser', 3750, null, 450, 'Oiliness', 'Balances excess sebum and keeps shine in check. Key ingredients: Niacinamide, Rice Water, Rice Extract.', 'assets/products/plum-thinkderma-rice-water-niacinamide-clear-moisture-gel-cream.jpeg', '', true),
  ('nr-155', 'Roushun', 'Roushun - Aloe Vera 99% Soothing Gel (300 ml)', 'moisturiser', 1750, null, 250, 'Dry & Dull', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Aloe Vera.', 'assets/other%20products/ROUSHUN%20Aloe%20Vera%20Gel%20Product%20Shot.png', '', true),
  ('nr-156', 'Roushun', 'Roushun - Olive Oil Hair Treatment Nourish Repair Mask (500 ml)', 'hair', 2450, null, 250, 'Dry & Dull', 'Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Olive Oil.', 'assets/products/roushun-olive-oil-hair-treatment-nourish-repair.jpeg', '', true),
  ('nr-157', 'Roushun', 'Roushun - Olives 2-in-1 Express Hair Shampoo/Cond. (430 ml)', 'hair', 1850, null, 250, 'Dry & Dull', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Olive Oil.', 'assets/products/roushun-olives-series-2-in-1-express-hair-shampoo-conditioner.jpeg', '', true),
  ('nr-158', 'St. Ives', 'St. Ives - Renewing Collagen & Elastin Body Lotion (621 ml)', 'bath-body', 4450, null, 450, 'Fine Lines', 'Locks in all-day body moisture. Smooths fine lines and supports firmer-looking skin. Key ingredients: Collagen, Elastin.', 'assets/products/st-ives-renewing-collagen-elastin-body-lotion.jpeg', '', true),
  ('nr-159', 'The Derma Co', 'The Derma Co - 1% Hyaluronic Sunscreen Aqua Gel SPF 50 PA++++', 'sunscreen', 3950, null, 450, 'SPF 50', 'Protects against UVA/UVB rays. Balances excess sebum and keeps shine in check. Key ingredients: Hyaluronic Acid.', 'assets/DermaCo%20brand%20products%20for%20webpage/1%20hyluronic%20sunscreen%20aqua%20gel.png', '', true),
  ('nr-160', 'The Derma Co', 'The Derma Co - 2% Sali-Cinamide Anti-Acne Face Wash (80 ml)', 'face-wash', 2850, null, 250, 'Acne & Pimple', 'Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid, Niacinamide.', 'assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Sali-Cinamide%20Blemish%20Face%20Wash%20with%202%25%20Salicylic%20Acid%20%26%202%25%20Niacinamide%20-%2080ml.png', '', true),
  ('nr-161', 'The Derma Co', 'The Derma Co - 2% Salicylic Acid Gel Face Wash (100 ml)', 'face-wash', 2700, null, 250, 'Acne & Pimple', 'Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid.', 'assets/DermaCo%20brand%20products%20for%20webpage/The%20Derma%20Co%20-%202%25%20Salicylic%20Acid%20Gel%20Face%20Wash%20(100%20ml).png', '', true),
  ('nr-162', 'The Derma Co', 'The Derma Co - 20% Vitamin C Face Serum (30 ml)', 'serum', 6000, null, 450, 'Dark Spots', 'Fades dark spots and post-blemish marks gradually. Key ingredients: Vitamin C.', 'assets/DermaCo%20brand%20products%20for%20webpage/20%25%20Vitamin%20C%20Face%20Serum%20-%2020ml.png', '', true),
  ('nr-163', 'The Derma Co', 'The Derma Co - 5% Niacinamide Daily Face Serum (30 ml)', 'serum', 3500, null, 450, 'Oiliness', 'Balances excess sebum and keeps shine in check. Key ingredients: Niacinamide.', 'assets/DermaCo%20brand%20products%20for%20webpage/The%20Derma%20Co%20-%205%25%20Niacinamide%20Daily%20Face%20Serum%20(30%20ml).png', '', true),
  ('nr-164', 'Garnier', 'Garnier - Body Intensive 7 Days Hydrating Lotion (Aloe Vera, Mango, Shea Butter) (400 ml)', 'bath-body', 0, null, 250, '', 'Garnier - Body Intensive 7 Days Hydrating Lotion (Aloe Vera, Mango, Shea Butter) (400 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/garnier-body-intensive-7-days-hydrating-lotion-aloe-vera-mango-shea-butter.jpeg', '', true),
  ('nr-165', 'Roushun', 'Roushun - Aloe Vera 99% Soothing Moisturizing Gel (300 ml)', 'moisturiser', 0, null, 250, '', 'Roushun - Aloe Vera 99% Soothing Moisturizing Gel (300 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/roushun-aloe-vera-99-soothing-moisturizing-gel.jpeg', '', true),
  ('nr-166', 'L''Oréal Paris', 'L''Oréal Paris - Glycolic-Bright Glowing Cream Day SPF 17 & Glowing Daily Cleanser Foam (Glycolic Acid)', 'daily', 0, null, 250, '', 'L''Oréal Paris - Glycolic-Bright Glowing Cream Day SPF 17 & Glowing Daily Cleanser Foam (Glycolic Acid). Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-paris-glycolic-bright-glowing-cream-day-spf-17-glowing-daily-cleans.jpeg', '', true),
  ('nr-167', 'L''Oréal Paris', 'L''Oréal Paris - Revitalift 1.5% Pure Hyaluronic Acid Serum & Hyaluronic Acid Plumping Cream Day', 'serum', 0, null, 250, '', 'L''Oréal Paris - Revitalift 1.5% Pure Hyaluronic Acid Serum & Hyaluronic Acid Plumping Cream Day. Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-paris-revitalift-1-5-pure-hyaluronic-acid-serum-hyaluronic-acid-plu.jpeg', '', true),
  ('nr-168', 'L''Oréal Paris', 'L''Oréal Paris - Revitalift Anti-Wrinkle + Firming Day Cream SPF 25 & Night Cream', 'moisturiser', 0, null, 250, '', 'L''Oréal Paris - Revitalift Anti-Wrinkle + Firming Day Cream SPF 25 & Night Cream. Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-paris-revitalift-anti-wrinkle-firming-day-cream-spf-25-night-cream.jpeg', '', true),
  ('nr-169', 'Johnson''s', 'Johnson''s - Top-to-Toe Cuidado Completo Wash (500 ml)', 'bath-body', 0, null, 250, '', 'Johnson''s - Top-to-Toe Cuidado Completo Wash (500 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/johnson-s-top-to-toe-cuidado-completo-wash.jpeg', '', true),
  ('nr-170', 'Johnson''s', 'Johnson''s - Baby Lotion Pure & Gentle Daily Care (with coconut oil) (500 ml)', 'bath-body', 0, null, 250, '', 'Johnson''s - Baby Lotion Pure & Gentle Daily Care (with coconut oil) (500 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/johnson-s-baby-lotion-pure-gentle-daily-care-with-coconut-oil.jpeg', '', true),
  ('nr-171', 'Junsui', 'Junsui - Naturals Face Wash With Whitening Cool (Fresh Cooling Sensation) (100 g)', 'face-wash', 0, null, 250, '', 'Junsui - Naturals Face Wash With Whitening Cool (Fresh Cooling Sensation) (100 g). Message us on WhatsApp for pricing and availability.', 'assets/products/junsui-naturals-face-wash-with-whitening-cool-fresh-cooling-sensation.jpeg', '', true),
  ('nr-172', 'L''Oréal Paris', 'L''Oréal Paris - Serie Expert Vitamino Color Resveratrol Professional Shampoo (300 ml)', 'hair', 0, null, 250, '', 'L''Oréal Paris - Serie Expert Vitamino Color Resveratrol Professional Shampoo (300 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-professionnel-paris-serie-expert-vitamino-color-resveratrol-profess.jpeg', '', true),
  ('nr-173', 'La Roche-Posay', 'La Roche-Posay - Effaclar Duo(+) Corrective Unclogging Care & Anthelios UVMune 400 Invisible Fluid SPF 50+', 'sunscreen', 0, null, 250, '', 'La Roche-Posay - Effaclar Duo(+) Corrective Unclogging Care & Anthelios UVMune 400 Invisible Fluid SPF 50+. Message us on WhatsApp for pricing and availability.', 'assets/products/la-roche-posay-effaclar-duo-corrective-unclogging-care-anthelios-uvmune-400.jpeg', '', true),
  ('nr-174', 'Himalaya', 'Himalaya - Natural Glow Kesar Face Cream & Natural Glow Kesar Face Wash (150 ml)', 'face-wash', 0, null, 250, '', 'Himalaya - Natural Glow Kesar Face Cream & Natural Glow Kesar Face Wash (150 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/himalaya-natural-glow-kesar-face-cream-natural-glow-kesar-face-wash.jpeg', '', true),
  ('nr-175', 'Garnier', 'Garnier - Ultimate Blends Repairing Hair Food Papaya & Coconut Shampoo (350 ml)', 'hair', 0, null, 250, '', 'Garnier - Ultimate Blends Repairing Hair Food Papaya & Coconut Shampoo (350 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/garnier-ultimate-blends-repairing-hair-food-papaya-coconut-shampoo.jpeg', '', true),
  ('nr-176', 'Himalaya', 'Himalaya - Purifying Neem Face Wash (100 ml)', 'face-wash', 0, null, 250, '', 'Himalaya - Purifying Neem Face Wash (100 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/himalaya-purifying-neem-face-wash.jpeg', '', true),
  ('nr-177', 'Neutrogena', 'Neutrogena - Oil-Free Acne Wash Salicylic Acid 2% w/w (269 ml)', 'face-wash', 0, null, 250, '', 'Neutrogena - Oil-Free Acne Wash Salicylic Acid 2% w/w (269 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/neutrogena-oil-free-acne-wash-salicylic-acid-2-w-w.jpeg', '', true),
  ('nr-178', 'CeraVe', 'CeraVe - Foaming Cleanser For Normal to Dry Skin (3 Essential Ceramides & Hyaluronic Acid) (8 FL OZ / 236 mL)', 'cleanser', 0, null, 250, '', 'CeraVe - Foaming Cleanser For Normal to Dry Skin (3 Essential Ceramides & Hyaluronic Acid) (8 FL OZ / 236 mL). Message us on WhatsApp for pricing and availability.', 'assets/products/cerave-foaming-cleanser-for-normal-to-dry-skin-3-essential-ceramides-hyalur.jpeg', '', true),
  ('nr-179', 'CeraVe', 'CeraVe - Hydrating Facial Cleanser For Normal to Dry Skin (3 Essential Ceramides & Hyaluronic Acid) (8 FL OZ / 236 mL)', 'cleanser', 0, null, 250, '', 'CeraVe - Hydrating Facial Cleanser For Normal to Dry Skin (3 Essential Ceramides & Hyaluronic Acid) (8 FL OZ / 236 mL). Message us on WhatsApp for pricing and availability.', 'assets/products/cerave-hydrating-facial-cleanser-for-normal-to-dry-skin-3-essential-ceramid.jpeg', '', true),
  ('nr-180', 'CeraVe', 'CeraVe - Acne Control Cleanser With Salicylic Acid & Niacinamide (8 FL OZ (236 mL))', 'cleanser', 0, null, 250, '', 'CeraVe - Acne Control Cleanser With Salicylic Acid & Niacinamide (8 FL OZ (236 mL)). Message us on WhatsApp for pricing and availability.', 'assets/products/cerave-acne-control-cleanser-with-salicylic-acid-niacinamide.jpeg', '', true),
  ('nr-181', 'The Ordinary', 'The Ordinary - Hyaluronic Acid 2% + B5 with Ceramides Deep Hydration Serum (30 ml / 1.01 fl. oz.)', 'serum', 0, null, 250, '', 'The Ordinary - Hyaluronic Acid 2% + B5 with Ceramides Deep Hydration Serum (30 ml / 1.01 fl. oz.). Message us on WhatsApp for pricing and availability.', 'assets/products/the-ordinary-hyaluronic-acid-2-b5-with-ceramides-deep-hydration-serum.jpeg', '', true),
  ('nr-182', 'CeraVe', 'CeraVe - Hydrating Cleanser For Normal to Dry Skin (3 Essential Ceramides & Hyaluronic Acid) (8 FL OZ / 236 mL)', 'cleanser', 0, null, 250, '', 'CeraVe - Hydrating Cleanser For Normal to Dry Skin (3 Essential Ceramides & Hyaluronic Acid) (8 FL OZ / 236 mL). Message us on WhatsApp for pricing and availability.', 'assets/products/cerave-hydrating-cleanser-for-normal-to-dry-skin-3-essential-ceramides-hyal.jpeg', '', true),
  ('nr-183', 'Roushun', 'Roushun - Aloe Vera 99% Soothing Moisturizing Gel (300ml)', 'moisturiser', 0, null, 250, '', 'Roushun - Aloe Vera 99% Soothing Moisturizing Gel (300ml). Message us on WhatsApp for pricing and availability.', 'assets/products/roushun-aloe-vera-99-soothing-moisturizing-gel-2.jpeg', '', true),
  ('nr-184', 'Simple', 'Simple - Kind To Skin Refreshing Facial Wash (Vitamins B5+E) (150 mL)', 'face-wash', 0, null, 250, '', 'Simple - Kind To Skin Refreshing Facial Wash (Vitamins B5+E) (150 mL). Message us on WhatsApp for pricing and availability.', 'assets/products/simple-kind-to-skin-refreshing-facial-wash-vitamins-b5-e.jpeg', '', true),
  ('nr-185', 'Simple', 'Simple - Water Boost Micellar Cleansing Water (200mL)', 'cleanser', 0, null, 250, '', 'Simple - Water Boost Micellar Cleansing Water (200mL). Message us on WhatsApp for pricing and availability.', 'assets/products/simple-water-boost-micellar-cleansing-water.jpeg', '', true),
  ('nr-186', 'Sunsilk', 'Sunsilk - Strong & Long Shampoo (Biotin, Aloe Vera and Sunflower Oil)', 'hair', 0, null, 250, '', 'Sunsilk - Strong & Long Shampoo (Biotin, Aloe Vera and Sunflower Oil). Message us on WhatsApp for pricing and availability.', 'assets/products/sunsilk-strong-long-shampoo-biotin-aloe-vera-and-sunflower-oil.jpeg', '', true),
  ('nr-187', 'L''Oréal Paris', 'L''Oréal Paris - Serie Expert Absolut Repair Molecular Professional Shampoo (Peptides Bonder + 5 Amino Acids) (500 ml / 16.9 FL.OZ)', 'hair', 0, null, 250, '', 'L''Oréal Paris - Serie Expert Absolut Repair Molecular Professional Shampoo (Peptides Bonder + 5 Amino Acids) (500 ml / 16.9 FL.OZ). Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-professionnel-paris-serie-expert-absolut-repair-molecular-professio.jpeg', '', true),
  ('nr-188', 'L''Oréal Paris', 'L''Oréal Paris - Serie Expert Inforcer Professional Shampoo (B6 + Biotina) (300ml / 303g)', 'hair', 0, null, 250, '', 'L''Oréal Paris - Serie Expert Inforcer Professional Shampoo (B6 + Biotina) (300ml / 303g). Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-professionnel-paris-serie-expert-inforcer-professional-shampoo-b6-b.jpeg', '', true),
  ('nr-189', 'L''Oréal Paris', 'L''Oréal Paris - Serie Expert Liss Unlimited Professional Shampoo (ProKeratin) (500ml)', 'hair', 0, null, 250, '', 'L''Oréal Paris - Serie Expert Liss Unlimited Professional Shampoo (ProKeratin) (500ml). Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-professionnel-paris-serie-expert-liss-unlimited-professional-shampo.jpeg', '', true),
  ('nr-190', 'L''Oréal Paris', 'L''Oréal Paris - Serie Expert Absolut Repair Professional Shampoo (Protein + Gold Quinoa)', 'hair', 0, null, 250, '', 'L''Oréal Paris - Serie Expert Absolut Repair Professional Shampoo (Protein + Gold Quinoa). Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-professionnel-paris-serie-expert-absolut-repair-professional-shampo.jpeg', '', true),
  ('nr-191', 'Garnier', 'Garnier - Bright Complete Vitamin C Serum Cream UV (3X Vitamin C & Yuzu Lemon)', 'moisturiser', 0, null, 250, '', 'Garnier - Bright Complete Vitamin C Serum Cream UV (3X Vitamin C & Yuzu Lemon). Message us on WhatsApp for pricing and availability.', 'assets/products/garnier-skin-naturals-bright-complete-vitamin-c-serum-cream-uv-3x-vitamin-c.jpeg', '', true),
  ('nr-192', 'Garnier', 'Garnier - Sleek & Shine Anti-Frizz Serum (With Argan Oil from Morocco) (150 ml / 5.1 FL OZ)', 'hair', 0, null, 250, '', 'Garnier - Sleek & Shine Anti-Frizz Serum (With Argan Oil from Morocco) (150 ml / 5.1 FL OZ). Message us on WhatsApp for pricing and availability.', 'assets/products/garnier-fructis-sleek-shine-anti-frizz-serum-with-argan-oil-from-morocco.jpeg', '', true),
  ('nr-193', 'Garnier', 'Garnier - Hair Food Banana Nourishing Shampoo (350 ml)', 'hair', 0, null, 250, '', 'Garnier - Hair Food Banana Nourishing Shampoo (350 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/garnier-ultimate-blends-hair-food-banana-nourishing-shampoo.jpeg', '', true),
  ('nr-194', 'Garnier', 'Garnier - Ultimate Blends Hair Food Cocoa Butter Curl Restoring 3-in-1 Mask Treatment (390 ml)', 'hair', 0, null, 250, '', 'Garnier - Ultimate Blends Hair Food Cocoa Butter Curl Restoring 3-in-1 Mask Treatment (390 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/garnier-ultimate-blends-hair-food-cocoa-butter-curl-restoring-3-in-1-mask-t.jpeg', '', true),
  ('nr-195', 'Garnier', 'Garnier - Ultimate Blends Hair Food Banana Nourishing Conditioner (350 ml)', 'hair', 0, null, 250, '', 'Garnier - Ultimate Blends Hair Food Banana Nourishing Conditioner (350 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/garnier-ultimate-blends-hair-food-banana-nourishing-conditioner.jpeg', '', true),
  ('nr-196', 'Garnier', 'Garnier - Ultimate Blends Papaya Hair Food Repairing Conditioner (350ml)', 'hair', 0, null, 250, '', 'Garnier - Ultimate Blends Papaya Hair Food Repairing Conditioner (350ml). Message us on WhatsApp for pricing and availability.', 'assets/products/garnier-ultimate-blends-papaya-hair-food-repairing-conditioner.jpeg', '', true),
  ('nr-197', 'Vaseline', 'Vaseline - Glazed and Glisten Golden Hour Glow Gel Oil Vanilla Cocoa (100% Pure Cocoa Butter Shimmering Oil) (200 mL)', 'bath-body', 0, null, 250, '', 'Vaseline - Glazed and Glisten Golden Hour Glow Gel Oil Vanilla Cocoa (100% Pure Cocoa Butter Shimmering Oil) (200 mL). Message us on WhatsApp for pricing and availability.', 'assets/products/vaseline-glazed-and-glisten-golden-hour-glow-gel-oil-vanilla-cocoa-100-pure.jpeg', '', true),
  ('nr-198', 'Vaseline', 'Vaseline - Healthy Bright SPF 50+ PA++++ Daily Protection & Brightening Serum (170ml)', 'sunscreen', 0, null, 250, '', 'Vaseline - Healthy Bright SPF 50+ PA++++ Daily Protection & Brightening Serum (170ml). Message us on WhatsApp for pricing and availability.', 'assets/products/vaseline-healthy-bright-spf-50-pa-daily-protection-brightening-serum.jpeg', '', true),
  ('nr-199', 'Vaseline', 'Vaseline - Intensive Care Advanced Repair Skin Relief Gel Oil (150 mL)', 'bath-body', 0, null, 250, '', 'Vaseline - Intensive Care Advanced Repair Skin Relief Gel Oil (150 mL). Message us on WhatsApp for pricing and availability.', 'assets/products/vaseline-intensive-care-advanced-repair-skin-relief-gel-oil.jpeg', '', true),
  ('nr-200', 'Vaseline', 'Vaseline - Intensive Care Cocoa Radiant Serum in Lotion (Cocoa Butter) (600 ml)', 'bath-body', 0, null, 250, '', 'Vaseline - Intensive Care Cocoa Radiant Serum in Lotion (Cocoa Butter) (600 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/vaseline-intensive-care-cocoa-radiant-serum-in-lotion-cocoa-butter.jpeg', '', true),
  ('nr-202', 'Lotus', 'Lotus - WhiteGlow Skin Whitening & Brightening Gel Crème SPF 25 PA+++ (40g)', 'moisturiser', 0, null, 250, '', 'Lotus - WhiteGlow Skin Whitening & Brightening Gel Crème SPF 25 PA+++ (40g). Message us on WhatsApp for pricing and availability.', 'assets/products/lotus-herbals-whiteglow-skin-whitening-brightening-gel-creme-spf-25-pa.jpeg', '', true),
  ('nr-203', 'Lotus', 'Lotus - WhiteGlow Skin Whitening & Brightening Nourishing Night Crème', 'moisturiser', 0, null, 250, '', 'Lotus - WhiteGlow Skin Whitening & Brightening Nourishing Night Crème. Message us on WhatsApp for pricing and availability.', 'assets/products/lotus-herbals-whiteglow-skin-whitening-brightening-nourishing-night-creme.jpeg', '', true),
  ('nr-204', 'Lotus', 'Lotus - WhiteGlow Skin Whitening & Brightening Gel Crème SPF 25 PA+++ (40g)', 'moisturiser', 0, null, 250, '', 'Lotus - WhiteGlow Skin Whitening & Brightening Gel Crème SPF 25 PA+++ (40g). Message us on WhatsApp for pricing and availability.', 'assets/products/lotus-herbals-whiteglow-skin-whitening-brightening-gel-creme-spf-25-pa-2.jpeg', '', true),
  ('nr-205', 'Nivea', 'Nivea - Purifying Face Wash (Ocean Algae, Mixed to Oily Skin) (150ml)', 'face-wash', 0, null, 250, '', 'Nivea - Purifying Face Wash (Ocean Algae, Mixed to Oily Skin) (150ml). Message us on WhatsApp for pricing and availability.', 'assets/products/nivea-purifying-face-wash-ocean-algae-mixed-to-oily-skin.jpeg', '', true),
  ('nr-206', 'Nivea', 'Nivea - Creme', 'moisturiser', 0, null, 250, '', 'Nivea - Creme. Message us on WhatsApp for pricing and availability.', 'assets/products/nivea-creme.jpeg', '', true),
  ('nr-207', 'OGX', 'OGX - Ever Straightening + Brazilian Keratin Smooth Conditioner & Shampoo (385 ml)', 'hair', 0, null, 250, '', 'OGX - Ever Straightening + Brazilian Keratin Smooth Conditioner & Shampoo (385 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/ogx-ever-straightening-brazilian-keratin-smooth-conditioner-shampoo.jpeg', '', true),
  ('nr-208', 'OGX', 'OGX - Nourishing + Coconut Milk Shampoo & Conditioner (385 ml)', 'hair', 0, null, 250, '', 'OGX - Nourishing + Coconut Milk Shampoo & Conditioner (385 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/ogx-nourishing-coconut-milk-shampoo-conditioner.jpeg', '', true),
  ('nr-209', 'Roushun', 'Roushun - 99% Aloe Shampoo Smooth Silky (300ml)', 'hair', 0, null, 250, '', 'Roushun - 99% Aloe Shampoo Smooth Silky (300ml). Message us on WhatsApp for pricing and availability.', 'assets/products/roushun-99-aloe-shampoo-smooth-silky.jpeg', '', true),
  ('nr-210', 'The Ordinary', 'The Ordinary - Multi-Peptide + HA Serum (30 ml)', 'serum', 0, null, 250, '', 'The Ordinary - Multi-Peptide + HA Serum (30 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/the-ordinary-multi-peptide-ha-serum.jpeg', '', true),
  ('nr-211', 'TRESemmé', 'TRESemmé - Botanique Nourish & Replenish Conditioner with Coconut Oil & Aloe Vera (400 mL)', 'hair', 0, null, 250, '', 'TRESemmé - Botanique Nourish & Replenish Conditioner with Coconut Oil & Aloe Vera (400 mL). Message us on WhatsApp for pricing and availability.', 'assets/products/tresemme-botanique-nourish-replenish-conditioner-with-coconut-oil-aloe-vera.jpeg', '', true),
  ('nr-212', 'TRESemmé', 'TRESemmé - Coconut Nourish + Coconut Oil & Aloe Vera Shampoo', 'hair', 0, null, 250, '', 'TRESemmé - Coconut Nourish + Coconut Oil & Aloe Vera Shampoo. Message us on WhatsApp for pricing and availability.', 'assets/products/tresemme-coconut-nourish-coconut-oil-aloe-vera-shampoo.jpeg', '', true),
  ('nr-213', 'TRESemmé', 'TRESemmé - Nourish Coconut Coconut Oil & Aloe Vera Conditioner (400 mL)', 'hair', 0, null, 250, '', 'TRESemmé - Nourish Coconut Coconut Oil & Aloe Vera Conditioner (400 mL). Message us on WhatsApp for pricing and availability.', 'assets/products/tresemme-nourish-coconut-coconut-oil-aloe-vera-conditioner.jpeg', '', true),
  ('nr-214', 'TRESemmé', 'TRESemmé - Botanique Nourish & Replenish Shampoo with Olive Oil and Camellia Oil', 'hair', 0, null, 250, '', 'TRESemmé - Botanique Nourish & Replenish Shampoo with Olive Oil and Camellia Oil. Message us on WhatsApp for pricing and availability.', 'assets/products/tresemme-botanique-nourish-replenish-shampoo-with-olive-oil-and-camellia-oi.jpeg', '', true),
  ('nr-215', 'TRESemmé', 'TRESemmé - Revitalized Color + Hibiscus Essence Shampoo & Conditioner (828 mL)', 'hair', 0, null, 250, '', 'TRESemmé - Revitalized Color + Hibiscus Essence Shampoo & Conditioner (828 mL). Message us on WhatsApp for pricing and availability.', 'assets/products/tresemme-revitalized-color-hibiscus-essence-shampoo-conditioner.jpeg', '', true),
  ('nr-216', 'OGX', 'OGX - Thick & Full + Biotin & Collagen Conditioner & Shampoo (385 ml)', 'hair', 0, null, 250, '', 'OGX - Thick & Full + Biotin & Collagen Conditioner & Shampoo (385 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/ogx-thick-full-biotin-collagen-conditioner-shampoo.jpeg', '', true),
  ('nr-217', 'Olay', 'Olay - Essential Botanicals Body Wash (Vanilla Cream & Honey / Passionflower & Lychee / White Tea & Bergamot)', 'bath-body', 0, null, 250, '', 'Olay - Essential Botanicals Body Wash (Vanilla Cream & Honey / Passionflower & Lychee / White Tea & Bergamot). Message us on WhatsApp for pricing and availability.', 'assets/products/olay-essential-botanicals-body-wash-vanilla-cream-honey-passionflower-lyche.jpeg', '', true),
  ('nr-219', 'L''Oréal Paris', 'L''Oréal Paris - Elvive Extraordinary Oil Nourishing Shampoo (Dry to Very Dry Hair)', 'hair', 0, null, 250, '', 'L''Oréal Paris - Elvive Extraordinary Oil Nourishing Shampoo (Dry to Very Dry Hair). Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-paris-elvive-extraordinary-oil-nourishing-shampoo-dry-to-very-dry-h.jpeg', '', true),
  ('nr-220', 'L''Oréal Paris', 'L''Oréal Paris - Elvive Extraordinary Oil Sublime Hair Serum (Dry Hair) (100 ml)', 'hair', 0, null, 250, '', 'L''Oréal Paris - Elvive Extraordinary Oil Sublime Hair Serum (Dry Hair) (100 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-paris-elvive-extraordinary-oil-sublime-hair-serum-dry-hair.jpeg', '', true),
  ('nr-221', 'L''Oréal Paris', 'L''Oréal Paris - Hair Spa Deep Nourishing Creambath (For Dry Hair With Water Lily)', 'hair', 0, null, 250, '', 'L''Oréal Paris - Hair Spa Deep Nourishing Creambath (For Dry Hair With Water Lily). Message us on WhatsApp for pricing and availability.', 'assets/products/l-oreal-professionnel-paris-hair-spa-deep-nourishing-creambath-for-dry-hair.jpeg', '', true),
  ('nr-222', 'YC', 'YC - Whitening Face Wash Neem Extract (100 ml)', 'face-wash', 0, null, 250, '', 'YC - Whitening Face Wash Neem Extract (100 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/yc-whitening-face-wash-neem-extract.jpeg', '', true),
  ('nr-223', 'YC', 'YC - Whitening Face Wash Milk Extract (100 ml)', 'face-wash', 0, null, 250, '', 'YC - Whitening Face Wash Milk Extract (100 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/yc-whitening-face-wash-milk-extract.jpeg', '', true),
  ('nr-224', 'YC', 'YC - Whitening Face Wash Bamboo Charcoal (100 g)', 'face-wash', 0, null, 250, '', 'YC - Whitening Face Wash Bamboo Charcoal (100 g). Message us on WhatsApp for pricing and availability.', 'assets/products/yc-whitening-face-wash-bamboo-charcoal.jpeg', '', true),
  ('nr-225', 'YC', 'YC - Whitening Face Wash Cucumber Extract (100 ml)', 'face-wash', 0, null, 250, '', 'YC - Whitening Face Wash Cucumber Extract (100 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/yc-whitening-face-wash-cucumber-extract.jpeg', '', true),
  ('nr-227', 'Kojie-San', 'Kojie-San - Skin Lightening Soap Classic', 'bath-body', 0, null, 250, '', 'Kojie-San - Skin Lightening Soap Classic. Message us on WhatsApp for pricing and availability.', 'assets/products/kojie-san-skin-lightening-soap-classic.jpeg', '', true),
  ('nr-228', 'Plum', 'Plum - Green Tea & Zinc Super-Matte Sunscreen Gel SPF 50 PA++++ (50 g / 1.76 oz.)', 'sunscreen', 0, null, 250, '', 'Plum - Green Tea & Zinc Super-Matte Sunscreen Gel SPF 50 PA++++ (50 g / 1.76 oz.). Message us on WhatsApp for pricing and availability.', 'assets/products/plum-green-tea-zinc-super-matte-sunscreen-gel-spf-50-pa.jpeg', '', true),
  ('nr-229', 'Minimalist', 'Minimalist - Niacinamide 05% Face Serum (with Bifida Ferment + Oat Extract + Hyaluronic Acid) (30ml / 1 fl oz)', 'serum', 0, null, 250, '', 'Minimalist - Niacinamide 05% Face Serum (with Bifida Ferment + Oat Extract + Hyaluronic Acid) (30ml / 1 fl oz). Message us on WhatsApp for pricing and availability.', 'assets/Minimalist%20brand%20products%20for%20webpage/my%20Web%20finel%20images%20(1).png', '', true),
  ('nr-230', 'Minimalist', 'Minimalist - Niacinamide 05% Face Serum (with Bifida Ferment + Oat Extract + Hyaluronic Acid) (30ml / 1 fl oz)', 'serum', 0, null, 250, '', 'Minimalist - Niacinamide 05% Face Serum (with Bifida Ferment + Oat Extract + Hyaluronic Acid) (30ml / 1 fl oz). Message us on WhatsApp for pricing and availability.', 'assets/Minimalist%20brand%20products%20for%20webpage/my%20Web%20finel%20images%20(2).png', '', true),
  ('nr-231', 'Minimalist', 'Minimalist - Vitamin B5 10% Moisturizer (Oily Skin, with Copper, Zinc & Magnesium + Hyaluronic Acid + Betaine) (50g / 1.7 oz)', 'moisturiser', 0, null, 250, '', 'Minimalist - Vitamin B5 10% Moisturizer (Oily Skin, with Copper, Zinc & Magnesium + Hyaluronic Acid + Betaine) (50g / 1.7 oz). Message us on WhatsApp for pricing and availability.', 'assets/Minimalist%20brand%20products%20for%20webpage/my%20Web%20finel%20images%20(4).png', '', true),
  ('nr-233', 'CeraVe', 'Cerave Facial Moisturizing Lotion PM 59ml', 'moisturiser', 0, null, 250, '', 'Cerave Facial Moisturizing Lotion PM 59ml. Message us on WhatsApp for pricing and availability.', 'assets/Cereve%20brand%20products%20for%20web%20page/Cerave%20Facial%20Moisturizing%20Lotion%20PM%2059ml.png', '', true),
  ('nr-234', 'CeraVe', 'Cerave Moisturising Cream 454g', 'moisturiser', 0, null, 250, '', 'Cerave Moisturising Cream 454g. Message us on WhatsApp for pricing and availability.', 'assets/Cereve%20brand%20products%20for%20web%20page/Cerave%20Moisturising%20Cream%20454g.png', '', true),
  ('nr-235', 'CeraVe', 'Cerave Moisturizing Lotion 236ml', 'moisturiser', 0, null, 250, '', 'Cerave Moisturizing Lotion 236ml. Message us on WhatsApp for pricing and availability.', 'assets/Cereve%20brand%20products%20for%20web%20page/Cerave%20Moisturizing%20Lotion%20236ml.png', '', true),
  ('nr-236', 'CeraVe', 'CeraVe - Foaming Facial Cleanser', 'cleanser', 0, null, 250, '', 'CeraVe - Foaming Facial Cleanser. Message us on WhatsApp for pricing and availability.', 'assets/Cereve%20brand%20products%20for%20web%20page/Foaming%20Facial%20Cleanser.png', '', true),
  ('nr-237', 'CeraVe', 'Cerave Acne Control Cleanser 236ml', 'cleanser', 0, null, 250, '', 'Cerave Acne Control Cleanser 236ml. Message us on WhatsApp for pricing and availability.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cerave%20Acne%20Control%20Cleanser%20236ml%20-%20USA.png', '', true),
  ('nr-238', 'CeraVe', 'Cerave Skin Renewing Night Cream 48g', 'moisturiser', 0, null, 250, '', 'Cerave Skin Renewing Night Cream 48g. Message us on WhatsApp for pricing and availability.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cerave%20Skin%20Renewing%20Night%20Cream%2048g.png', '', true),
  ('nr-239', 'Cetaphil', 'Cetaphil Baby Wash & Shampoo For Sensitive Skin 400ml', 'hair', 0, null, 250, '', 'Cetaphil Baby Wash & Shampoo For Sensitive Skin 400ml. Message us on WhatsApp for pricing and availability.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Baby%20Wash%20%26%20Shampoo%20For%20Sensitive%20Skin%20400ml.png', '', true),
  ('nr-240', 'Cetaphil', 'Cetaphil Daily Facial Cleanser 236ml', 'cleanser', 0, null, 250, '', 'Cetaphil Daily Facial Cleanser 236ml. Message us on WhatsApp for pricing and availability.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Daily%20Facial%20Cleanser%20236ml.png', '', true),
  ('nr-241', 'Cetaphil', 'Cetaphil Gentle Foaming Cleanser for All Skin Types 236ml', 'cleanser', 0, null, 250, '', 'Cetaphil Gentle Foaming Cleanser for All Skin Types 236ml. Message us on WhatsApp for pricing and availability.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Gentle%20Foaming%20Cleanser%20for%20All%20Skin%20Types%20236ml.png', '', true),
  ('nr-242', 'Cetaphil', 'Cetaphil Healthy Radiance Brightness Reveal Creamy Cleanser 100g', 'moisturiser', 0, null, 250, '', 'Cetaphil Healthy Radiance Brightness Reveal Creamy Cleanser 100g. Message us on WhatsApp for pricing and availability.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Healthy%20Radiance%20Brightness%20Reveal%20Creamy%20Cleanser%20100g.png', '', true),
  ('nr-243', 'Cetaphil', 'Cetaphil Moisturizing Cream Dry to Very Dry Skin 453g', 'moisturiser', 0, null, 250, '', 'Cetaphil Moisturizing Cream Dry to Very Dry Skin 453g. Message us on WhatsApp for pricing and availability.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Moisturizing%20Cream%20Dry%20to%20Very%20Dry%20Skin%20453g%20-%20Canada.png', '', true),
  ('nr-244', 'Cetaphil', 'Cetaphil Pro Acne Oil Control Foam Wash 236ml for Face [Ideal for Acne-prone skin]', 'cleanser', 0, null, 250, '', 'Cetaphil Pro Acne Oil Control Foam Wash 236ml for Face [Ideal for Acne-prone skin]. Message us on WhatsApp for pricing and availability.', 'assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Pro%20Acne%20Oil%20Control%20Foam%20Wash%20236ml%20for%20Face%20%5BIdeal%20for%20Acne-prone%20skin%5D.png', '', true),
  ('nr-245', 'The Ordinary', 'The Ordinary Hyaluronic Acid 2% + B5 30ml', 'serum', 0, null, 250, '', 'The Ordinary Hyaluronic Acid 2% + B5 30ml. Message us on WhatsApp for pricing and availability.', 'assets/The%20ordinary/The%20Ordinary%20Hyaluronic%20Acid%202%25%20%2B%20B5%2030ml.png', '', true),
  ('nr-246', 'Minimalist', 'Minimalist Aloe Shampoo Advertisement', 'hair', 0, null, 250, '', 'Minimalist Aloe Shampoo Advertisement. Message us on WhatsApp for pricing and availability.', 'assets/other%20products/Minimalist%20Aloe%20Shampoo%20Advertisement.png', '', true),
  ('nr-288', 'Mamaearth', 'Mamaearth - Rosemary Anti-Hair Fall Shampoo (250 ml)', 'hair', 0, null, 250, '', 'Mamaearth - Rosemary Anti-Hair Fall Shampoo (250 ml). Message us on WhatsApp for pricing and availability.', 'assets/products/mamaearth-rosemary-anti-hair-fall-shampoo-with-rosemary-methi-dana.jpeg', '', true),
  ('nr-289', 'Aveeno', 'Aveeno - Baby Daily Moisture Lotion / Wash & Shampoo', 'bath-body', 0, null, 250, '', 'Cleanses body skin without stripping natural moisture. Key ingredients: Colloidal Oatmeal. (Price pending — update price and remove pending: true to publish.)', 'assets/products/aveeno-baby-daily-moisture-lotion-354ml.jpeg', '', true),
  ('nr-290', 'Banana Boat', 'Banana Boat - Sport Ultra / Kids Sunscreen Lotion & Spray', 'sunscreen', 0, null, 250, '', 'Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Banana Extract, Colloidal Oatmeal. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-291', 'Cantu', 'Cantu - Shea Butter Leave-In Cond. Repair Cream / Curl Activator', 'hair', 0, null, 250, '', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Shea Butter. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-247', 'Caress', 'Caress - Daily Silk / Evenly Gorgeous Body Wash', 'bath-body', 0, null, 250, '', 'Cleanses body skin without stripping natural moisture. Key ingredients: Glycerin, Skin Softeners. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-248', 'CeraVe', 'CeraVe - Moisturizing Cream', 'moisturiser', 0, null, 250, '', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Ceramides, Glycerin. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-249', 'CeraVe', 'CeraVe - Resurfacing Retinol / Hydrating Hyaluronic Acid Seru', 'serum', 0, null, 250, '', 'Smooths fine lines and supports firmer-looking skin. Key ingredients: Hyaluronic Acid, Retinol, Ceramides. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-250', 'CeraVe', 'CeraVe - SA Smoothing Cleanser', 'cleanser', 0, null, 250, '', 'Refines pore appearance and smooths rough texture. Key ingredients: Ceramides, Glycerin. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-251', 'Cetaphil', 'Cetaphil - Bright Healthy Radiance Range', 'daily', 0, null, 250, '', 'Brightens dull skin and helps even out tone. Key ingredients: Glycerin, Niacinamide, Panthenol. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-252', 'Cetaphil', 'Cetaphil - DAM Daily Advance Ultra Hydrating Lotion', 'moisturiser', 0, null, 250, '', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Niacinamide, Panthenol. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-253', 'Conscious Chemist', 'Conscious Chemist - Gel Sunscreen SPF 50 PA++++ (50 g)', 'sunscreen', 0, null, 250, '', 'Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Broad-Spectrum UV Filters, Glycerin. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-254', 'Cetaphil', 'Cetaphil Moisturising Cream', 'moisturiser', 0, null, 250, '', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Niacinamide, Panthenol. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-255', 'The Ordinary', 'The Ordinary - Amino Acids + B5', 'serum', 0, null, 250, '', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Panthenol (Vitamin B5), Amino Acids. (Price pending — update price and remove pending: true to publish.)', 'assets/The ordinary/the-ordinary-amino-acids-b5.jpeg', '', true),
  ('nr-256', 'The Ordinary', 'The Ordinary - Niacinamide 10% + Zinc 1%', 'serum', 0, null, 250, '', 'Balances excess sebum and keeps shine in check. Key ingredients: Niacinamide, Zinc PCA. (Price pending — update price and remove pending: true to publish.)', 'assets/The ordinary/the-ordinary-niacinamide-10-zinc-1.jpeg', '', true),
  ('nr-257', 'The Ordinary', 'The Ordinary - Salicylic Acid 2% Solution', 'serum', 0, null, 250, '', 'Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid. (Price pending — update price and remove pending: true to publish.)', 'assets/The ordinary/the-ordinary-salicylic-acid-2-solution.jpeg', '', true),
  ('nr-258', 'The Ordinary', 'The Ordinary - AHA 30% + BHA 2% Peeling Solution', 'serum', 0, null, 250, '', 'Refines pore appearance and smooths rough texture. Key ingredients: Glycolic Acid (AHA), Salicylic Acid (BHA), AHAs. (Price pending — update price and remove pending: true to publish.)', 'assets/The ordinary/the-ordinary-aha-30-bha-2-peeling-solution.jpeg', '', true),
  ('nr-259', 'The Ordinary', 'The Ordinary - Alpha Arbutin 2% + HA', 'serum', 0, null, 250, '', 'Fades dark spots and post-blemish marks gradually. Key ingredients: Gluconolactone (PHA), Alpha Arbutin, Arbutin. (Price pending — update price and remove pending: true to publish.)', 'assets/The ordinary/the-ordinary-alpha-arbutin-2-ha.jpeg', '', true),
  ('nr-260', 'The Ordinary', 'The Ordinary - Retinol 0.2% in Squalane', 'serum', 0, null, 250, '', 'Smooths fine lines and supports firmer-looking skin. Key ingredients: Retinol, Squalane. (Price pending — update price and remove pending: true to publish.)', 'assets/The ordinary/the-ordinary-retinol-0-2-in-squalane.jpeg', '', true),
  ('nr-261', 'The Ordinary', 'The Ordinary - Caffeine Solution 5% + EGCG', 'serum', 0, null, 250, '', 'Fades dark spots and post-blemish marks gradually. Key ingredients: Caffeine, Green Tea EGCG. (Price pending — update price and remove pending: true to publish.)', 'assets/The ordinary/the-ordinary-caffeine-solution-5-egcg.jpeg', '', true),
  ('nr-262', 'YC', 'YC variants (Milk, Neem Extract, Acne Formula Deep Cleanse, Vit C, Cucumber Extract, Oil Control Charcoal, Pimple Fighting)', 'face-wash', 0, null, 250, '', 'Clears clogged pores and calms active breakouts. Key ingredients: Vitamin C, Neem Extract, Activated Charcoal, Cucumber Extract. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-263', 'Cetaphil', 'Sunscreen — Cetaphil, Nivea, Neutrogena', 'sunscreen', 0, null, 250, '', 'Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Glycerin, Niacinamide, Panthenol. (Price pending — update price and remove pending: true to publish.)', 'assets/products/cetaphil-sun-spf50-light-gel-50ml.jpeg', '', true),
  ('nr-264', 'Facewash', 'Facewash — Simple Purifying Gel Wash, Refreshing Facial Wash, Micellar Gel Wash', 'face-wash', 0, null, 250, '', 'Balances excess sebum and keeps shine in check. Key ingredients: Gentle Cleansing Agents, Glycerin. (Price pending — update price and remove pending: true to publish.)', 'assets/products/simple-refreshing-facial-wash-150ml.jpeg', '', true),
  ('nr-265', 'Dove', 'Dove — Deeply Nourishing, Caring Bath', 'bath-body', 0, null, 250, '', 'Cleanses body skin without stripping natural moisture. Key ingredients: Glycerin, Skin Softeners. (Price pending — update price and remove pending: true to publish.)', 'assets/products/dove-caring-bath-fine-silk.jpeg', '', true),
  ('nr-266', 'Dr. Rashel', 'Dr. Rashel - Anti-Aging Sun Cream SPF 100 PA+++', 'sunscreen', 0, null, 250, '', 'Protects against UVA/UVB rays. Smooths fine lines and supports firmer-looking skin. Key ingredients: Broad-Spectrum UV Filters, Glycerin. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-267', 'Dr. Rashel', 'Dr. Rashel - Sun Cream Hydrate / Whitening SPF 50', 'sunscreen', 0, null, 250, '', 'Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Broad-Spectrum UV Filters, Glycerin. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-268', 'Garnier Body', 'Garnier Body - Sakura Glow Hyaluron Body Serum-Lotion (400 ml)', 'bath-body', 0, null, 250, '', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Hyaluronic Acid, Sakura Extract. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-269', 'Garnier Fructis', 'Garnier Fructis - Grow Strong / Sleek/Shine / Pure Clean Sham', 'hair', 0, null, 250, '', 'Cleanses scalp gently. Strengthens strands from the root to reduce breakage. Key ingredients: Conditioning Agents, Botanical Oils. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-270', 'Garnier Fructis', 'Garnier Fructis - Hair Food / Treating Hair Masks (Assorted)', 'hair', 0, null, 250, '', 'Deeply conditions dry strands, cuts frizz, and boosts shine. Key ingredients: Conditioning Agents, Botanical Oils. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-271', 'Garnier Fructis', 'Garnier Fructis - Sleek & Shine Hair Serum', 'hair', 0, null, 250, '', 'Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-272', 'Garnier Skin Naturals', 'Garnier Skin Naturals - Sakura Glow / Light Complete Face Was', 'face-wash', 0, null, 250, '', 'Brightens dull skin and helps even out tone. Key ingredients: Sakura Extract. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-273', 'L''Oréal Professionnel', 'L''Oréal Professionnel - Série Expert Inforcer Shampoo (300 ml)', 'hair', 0, null, 250, '', 'Cleanses scalp gently. Strengthens strands from the root to reduce breakage. Key ingredients: Conditioning Agents, Botanical Oils. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-274', 'La Roche-Posay / Eucerin', 'La Roche-Posay / Eucerin - Dermocosmetic Skincare (Assorted)', 'daily', 0, null, 250, '', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Hydrating Actives, Soothing Extracts. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-275', 'Nature''s Secrets', 'Nature''s Secrets - Vitamin C Glow Offer Pack (2x Serums+Facia', 'serum', 0, null, 250, '', 'Brightens dull skin and helps even out tone. Key ingredients: Vitamin C. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-276', 'Neutrogena', 'Neutrogena - Hydro Boost Cleanser / Gel Cream', 'cleanser', 0, null, 250, '', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Mild Surfactants, Glycerin. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-277', 'Neutrogena', 'Neutrogena - Oil Balancing / Deep Clean Facial Wash', 'face-wash', 0, null, 250, '', 'Balances excess sebum and keeps shine in check. Key ingredients: Gentle Cleansing Agents, Glycerin. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-278', 'Neutrogena', 'Neutrogena - Ultra Sheer Dry-Touch Sunscreen', 'sunscreen', 0, null, 250, '', 'Protects against UVA/UVB rays. Balances excess sebum and keeps shine in check. Key ingredients: Broad-Spectrum UV Filters, Glycerin. (Price pending — update price and remove pending: true to publish.)', 'assets/products/neutrogena-ultra-sheer-dry-touch-sunblock-spf50.jpeg', '', true),
  ('nr-279', 'Nivea', 'Nivea - Nivea Creme (Blue Tin / Jar)', 'moisturiser', 0, null, 250, '', 'Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Emollients. (Price pending — update price and remove pending: true to publish.)', 'assets/products/nivea-creme.jpeg', '', true),
  ('nr-280', 'Nivea', 'Nivea - Nourishing Body Milk (Dark Blue) (400 ml)', 'bath-body', 0, null, 250, '', 'Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Milk Proteins. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-281', 'Nivea', 'Nivea - Refreshing / Purifying Face Wash (150 ml)', 'face-wash', 0, null, 250, '', 'Balances excess sebum and keeps shine in check. Key ingredients: Gentle Cleansing Agents, Glycerin. (Price pending — update price and remove pending: true to publish.)', 'assets/products/nivea-purifying-face-wash-ocean-algae-mixed-to-oily-skin.jpeg', '', true),
  ('nr-282', 'Nivea Sun', 'Nivea Sun - Kids Protect/Care 5-in-1 UV Protection Spray SPF', 'sunscreen', 0, null, 250, '', 'Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Broad-Spectrum UV Filters, Glycerin. (Price pending — update price and remove pending: true to publish.)', 'assets/products/nivea-sun-protect-moisture-spf50-200ml.jpeg', '', true),
  ('nr-283', 'OGX', 'OGX - Renewing + Argan Oil of Morocco Shampoo/Cond. (385 ml)', 'hair', 0, null, 250, '', 'Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Argan Oil. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-284', 'Reginald Men', 'Reginald Men - Helios Moisturising Sunscreen SPF 50+ PA++++ (', 'sunscreen', 0, null, 250, '', 'Protects against UVA/UVB rays. Hydrates deeply and restores soft, smooth texture. Key ingredients: Broad-Spectrum UV Filters, Glycerin. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-285', 'Sunsilk', 'Sunsilk - Activ-Infusion Anti-Dandruff Healthy Strong Shampoo', 'hair', 0, null, 250, '', 'Cleanses scalp gently. Lifts flakes and soothes an itchy scalp. Key ingredients: Conditioning Agents, Botanical Oils. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-286', 'Sunsilk', 'Sunsilk - Activ-Infusion Strong & Long Shampoo (625 ml)', 'hair', 0, null, 250, '', 'Cleanses scalp gently. Strengthens strands from the root to reduce breakage. Key ingredients: Conditioning Agents, Botanical Oils. (Price pending — update price and remove pending: true to publish.)', '', '', true),
  ('nr-287', 'TRESemmé', 'TRESemmé - Moisture Rich / Color Revitalize Shampoo/Cond.', 'hair', 0, null, 250, '', 'Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils. (Price pending — update price and remove pending: true to publish.)', '', '', true)
on conflict (id) do update set
  brand       = excluded.brand,
  name        = excluded.name,
  category    = excluded.category,
  price       = excluded.price,
  sale_price  = excluded.sale_price,
  delivery    = excluded.delivery,
  badge       = excluded.badge,
  description = excluded.description,
  image       = excluded.image,
  url         = excluded.url,
  active      = excluded.active,
  updated_at  = now();
