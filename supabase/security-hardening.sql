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
