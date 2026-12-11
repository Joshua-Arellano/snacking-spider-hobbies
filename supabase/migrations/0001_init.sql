-- Snacking Spider Hobbies — database schema, RLS and storage.
-- Run this in the Supabase SQL editor, or apply it with the Supabase CLI.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create table if not exists public.admin_users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'owner' check (role in ('owner')),
  created_at timestamptz not null default now()
);

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where id = auth.uid());
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Public content
-- ---------------------------------------------------------------------------

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  image_url text not null,
  description text,
  tags text[] not null default '{}',
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  body text not null,
  cover_image text,
  tags text[] not null default '{}',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  body text not null,
  cover_image text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  quote text not null,
  avatar_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  title text not null,
  tagline text not null,
  donation_note text,
  contact_email text not null,
  socials jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Commissions, chat, files, newsletter
-- ---------------------------------------------------------------------------

create table if not exists public.commissions (
  id uuid primary key default gen_random_uuid(),
  public_token text not null unique,
  name text not null,
  email text not null,
  item_type text not null,
  character_or_design text not null,
  colors text,
  size text,
  yarn_preference text,
  budget text,
  deadline text,
  description text not null,
  status text not null default 'pending'
    check (status in ('pending','quoted','accepted','in_progress','ready','shipped','completed','declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.commission_messages (
  id uuid primary key default gen_random_uuid(),
  commission_id uuid not null references public.commissions (id) on delete cascade,
  sender text not null check (sender in ('owner','client')),
  body text not null,
  read_by_owner boolean not null default false,
  read_by_client boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.commission_files (
  id uuid primary key default gen_random_uuid(),
  commission_id uuid not null references public.commissions (id) on delete cascade,
  storage_path text not null,
  filename text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  action text not null,
  entity text not null,
  entity_id text,
  detail jsonb,
  created_at timestamptz not null default now()
);

create index if not exists commissions_status_idx on public.commissions (status);
create index if not exists commission_messages_commission_idx on public.commission_messages (commission_id);
create index if not exists audit_log_created_idx on public.audit_log (created_at desc);

drop trigger if exists gallery_items_touch on public.gallery_items;
create trigger gallery_items_touch before update on public.gallery_items
for each row execute function public.touch_updated_at();

drop trigger if exists portfolio_projects_touch on public.portfolio_projects;
create trigger portfolio_projects_touch before update on public.portfolio_projects
for each row execute function public.touch_updated_at();

drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts
for each row execute function public.touch_updated_at();

drop trigger if exists testimonials_touch on public.testimonials;
create trigger testimonials_touch before update on public.testimonials
for each row execute function public.touch_updated_at();

drop trigger if exists faqs_touch on public.faqs;
create trigger faqs_touch before update on public.faqs
for each row execute function public.touch_updated_at();

drop trigger if exists site_settings_touch on public.site_settings;
create trigger site_settings_touch before update on public.site_settings
for each row execute function public.touch_updated_at();

drop trigger if exists commissions_touch on public.commissions;
create trigger commissions_touch before update on public.commissions
for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.admin_users enable row level security;
alter table public.gallery_items enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.posts enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.site_settings enable row level security;
alter table public.commissions enable row level security;
alter table public.commission_messages enable row level security;
alter table public.commission_files enable row level security;
alter table public.subscribers enable row level security;
alter table public.audit_log enable row level security;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'gallery_items','portfolio_projects','posts','testimonials','faqs',
    'site_settings','commissions','commission_messages','commission_files',
    'subscribers','audit_log'
  ] loop
    execute format('drop policy if exists owner_all on public.%I', table_name);
    execute format(
      'create policy owner_all on public.%I for all to authenticated using (public.is_owner()) with check (public.is_owner())',
      table_name
    );
  end loop;
end;
$$;

-- Public read access to published content only. Everything else is written
-- and read through server routes using the service role.
drop policy if exists public_read on public.gallery_items;
create policy public_read on public.gallery_items for select to anon, authenticated using (published);

drop policy if exists public_read on public.portfolio_projects;
create policy public_read on public.portfolio_projects for select to anon, authenticated using (published);

drop policy if exists public_read on public.posts;
create policy public_read on public.posts for select to anon, authenticated using (published);

drop policy if exists public_read on public.testimonials;
create policy public_read on public.testimonials for select to anon, authenticated using (published);

drop policy if exists public_read on public.faqs;
create policy public_read on public.faqs for select to anon, authenticated using (true);

drop policy if exists public_read on public.site_settings;
create policy public_read on public.site_settings for select to anon, authenticated using (true);

drop policy if exists owner_read on public.admin_users;
create policy owner_read on public.admin_users for select to authenticated using (public.is_owner());

-- ---------------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'commission-files',
  'commission-files',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists owner_objects on storage.objects;
create policy owner_objects on storage.objects for all to authenticated
using (bucket_id = 'commission-files' and public.is_owner())
with check (bucket_id = 'commission-files' and public.is_owner());
