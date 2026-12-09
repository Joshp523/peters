-- ============================================================
-- Peters — database schema for Supabase
-- Run this whole file once in Supabase → SQL Editor → New query.
-- Then run seed.sql. Then follow README step 4 to make yourself the owner.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Who may edit ----------
create table if not exists owners (
  user_id uuid primary key references auth.users on delete cascade
);

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from owners where user_id = auth.uid());
$$;

-- ---------- Site text and settings (one row) ----------
create table if not exists settings (
  id int primary key default 1 check (id = 1),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- Shop structure ----------
-- Sections group the things you make: Outerwear, Children, Leather & Cases, Bags…
create table if not exists sections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  intro text,
  sort int not null default 0,
  visible boolean not null default true
);

-- Measurement sets: which measurements a customer is asked for.
-- fields = [{ "key": "length", "label": "Length", "help": "...", "type": "number|text|select", "unit": "in", "options": ["S","M"], "required": true }]
create table if not exists measurement_sets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  intro text,
  fields jsonb not null default '[]'::jsonb
);

-- Categories are the item types a customer can commission (Jacket, Guitar case…)
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  section_id uuid references sections on delete set null,
  name text not null,
  slug text unique not null,
  description text,
  base_price numeric,              -- null = "priced on consultation"
  image_url text,
  uses_textile boolean not null default true,   -- ask "your textile or ours?"
  measurement_set_id uuid references measurement_sets on delete set null,
  sort int not null default 0,
  active boolean not null default true
);

-- Option groups are the steps of the order form (Collar, Closure, Pockets, Lining, Hardware…)
create table if not exists option_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  help text,
  multi boolean not null default false,     -- customer may pick several
  required boolean not null default true,
  sort int not null default 0
);

create table if not exists options (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references option_groups on delete cascade,
  name text not null,
  price numeric not null default 0,
  image_url text,
  exclusive_tag text,      -- options in one group sharing a tag cannot be picked together
  is_none boolean not null default false,  -- picking it clears the others ("No pockets")
  sort int not null default 0,
  active boolean not null default true
);

-- Which option groups appear for which category
create table if not exists category_option_groups (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories on delete cascade,
  group_id uuid not null references option_groups on delete cascade,
  unique (category_id, group_id)
);

-- The textile archive (quilts you have sourced)
create table if not exists textiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  image_url text,
  price numeric not null default 55,
  available boolean not null default true,
  sort int not null default 0
);

-- ---------- The collection ----------
create table if not exists pieces (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category_id uuid references categories on delete set null,
  lead text,
  textile text,
  story_textile text,
  story_technique text,
  quote text,
  details jsonb not null default '[]'::jsonb,   -- [{ "label": "Collar", "value": "Rounded" }]
  images jsonb not null default '[]'::jsonb,    -- ["https://…", …]  first is the cover
  made_on text,
  featured boolean not null default false,
  commissionable boolean not null default true,
  published boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Commission requests ----------
create table if not exists commissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new',   -- new · in conversation · accepted · in progress · finished · declined
  name text not null,
  email text not null,
  phone text,
  delivery text,
  address text,
  category_id uuid,
  summary jsonb not null,               -- what they chose, as readable lines
  measurements jsonb,
  notes text,
  inspiration_path text,
  estimate numeric,
  owner_notes text
);

-- ============================================================
-- Row level security: anyone may read the shop; only the owner may change it.
-- ============================================================
alter table owners enable row level security;
alter table settings enable row level security;
alter table sections enable row level security;
alter table measurement_sets enable row level security;
alter table categories enable row level security;
alter table option_groups enable row level security;
alter table options enable row level security;
alter table category_option_groups enable row level security;
alter table textiles enable row level security;
alter table pieces enable row level security;
alter table commissions enable row level security;

drop policy if exists "owner reads self" on owners;
create policy "owner reads self" on owners for select using (user_id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['settings','sections','measurement_sets','categories','option_groups','options','category_option_groups','textiles']
  loop
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select using (true)', t);
    execute format('drop policy if exists "owner write" on %I', t);
    execute format('create policy "owner write" on %I for all using (public.is_owner()) with check (public.is_owner())', t);
  end loop;
end $$;

drop policy if exists "read published" on pieces;
create policy "read published" on pieces for select using (published or public.is_owner());
drop policy if exists "owner write" on pieces;
create policy "owner write" on pieces for all using (public.is_owner()) with check (public.is_owner());

drop policy if exists "anyone may request" on commissions;
create policy "anyone may request" on commissions for insert
  with check (status = 'new' and owner_notes is null);
drop policy if exists "owner reads" on commissions;
create policy "owner reads" on commissions for select using (public.is_owner());
drop policy if exists "owner updates" on commissions;
create policy "owner updates" on commissions for update using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner deletes" on commissions;
create policy "owner deletes" on commissions for delete using (public.is_owner());

-- ============================================================
-- Photo storage
--   media        public: your piece photos and page images
--   inspiration  private: photos customers attach to a commission
-- ============================================================
insert into storage.buckets (id, name, public) values ('media', 'media', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public, file_size_limit) values ('inspiration', 'inspiration', false, 10485760)
  on conflict (id) do nothing;

drop policy if exists "owner manages media" on storage.objects;
create policy "owner manages media" on storage.objects for all
  using (bucket_id = 'media' and public.is_owner())
  with check (bucket_id = 'media' and public.is_owner());

drop policy if exists "anyone uploads inspiration" on storage.objects;
create policy "anyone uploads inspiration" on storage.objects for insert
  with check (bucket_id = 'inspiration');

drop policy if exists "owner reads inspiration" on storage.objects;
create policy "owner reads inspiration" on storage.objects for select
  using (bucket_id = 'inspiration' and public.is_owner());

drop policy if exists "owner deletes inspiration" on storage.objects;
create policy "owner deletes inspiration" on storage.objects for delete
  using (bucket_id = 'inspiration' and public.is_owner());
