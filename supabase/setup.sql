-- Learn2earns: full database setup in one file (migrations 0001-0006 + backfill).
-- Safe to run more than once. Supabase > SQL Editor > paste everything > Run.


-- Learner profile (name is printed on certificates).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now()
);

-- One row per checkout attempt.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_slug text not null,
  amount_thb integer not null,
  payment_method text not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  stripe_session_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- Course access. A bundle purchase creates one row per course it unlocks.
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_slug text not null,
  expires_at timestamptz not null,
  stripe_session_id text,
  created_at timestamptz not null default now(),
  unique (stripe_session_id, course_slug)
);
create index if not exists enrollments_user_course on public.enrollments (user_id, course_slug);

-- Row level security: learners can read only their own rows.
-- Orders and enrollments are written by the server (service role), never by the browser.
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.enrollments enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select using (auth.uid() = id);
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update using (auth.uid() = id);
drop policy if exists "read own orders" on public.orders;
create policy "read own orders" on public.orders for select using (auth.uid() = user_id);
drop policy if exists "read own enrollments" on public.enrollments;
create policy "read own enrollments" on public.enrollments for select using (auth.uid() = user_id);

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


alter table public.orders add column if not exists stripe_payment_intent text;
create index if not exists orders_payment_intent on public.orders (stripe_payment_intent);

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'paid', 'failed', 'refunded'));


alter table public.profiles add column if not exists phone text not null default '';

-- Email signup sends full_name + phone. Google sends full_name/name. Apple may send nothing,
-- so the site asks for missing details on /account/profile after the first sign-in.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Backfill: create a profile for accounts made before the trigger existed.
insert into public.profiles (id, full_name, phone)
select u.id,
       coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
       coalesce(u.raw_user_meta_data ->> 'phone', '')
from auth.users u
on conflict (id) do nothing;


alter table public.profiles add column if not exists avatar_url text not null default '';
alter table public.profiles add column if not exists address text not null default '';
alter table public.profiles add column if not exists wants_tax_invoice boolean not null default false;
alter table public.profiles add column if not exists tax_name text not null default '';
alter table public.profiles add column if not exists tax_id text not null default '';
alter table public.profiles add column if not exists tax_branch text not null default '';
alter table public.profiles add column if not exists tax_address text not null default '';
alter table public.profiles add column if not exists tax_phone text not null default '';

-- Profile photos: public bucket, max 2 MB, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Each member may only write files inside a folder named with their own user id: avatars/<user id>/...
drop policy if exists "avatar upload own" on storage.objects;
create policy "avatar upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatar update own" on storage.objects;
create policy "avatar update own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatar delete own" on storage.objects;
create policy "avatar delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Name split, gender and birth date (profile settings page).
alter table public.profiles add column if not exists first_name text not null default '';
alter table public.profiles add column if not exists last_name text not null default '';
alter table public.profiles add column if not exists gender text not null default '';
alter table public.profiles drop constraint if exists profiles_gender_check;
alter table public.profiles add constraint profiles_gender_check check (gender in ('', 'female', 'male', 'unspecified'));
alter table public.profiles add column if not exists birth_date date;

-- ===== 0006: admin role and editable content =====

alter table public.profiles add column if not exists is_admin boolean not null default false;

-- Members cannot make themselves admin: the "update own profile" policy must not touch is_admin.
create or replace function public.protect_is_admin()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if new.is_admin is distinct from old.is_admin and auth.role() <> 'service_role' and current_user <> 'postgres' then
    new.is_admin := old.is_admin;
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_protect_is_admin on public.profiles;
create trigger profiles_protect_is_admin before update on public.profiles
  for each row execute function public.protect_is_admin();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- A course (including its sections and lessons) is stored as one JSON document.
create table if not exists public.courses (
  slug text primary key,
  data jsonb not null,
  published boolean not null default true,
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.instructors (
  id text primary key,
  data jsonb not null,
  published boolean not null default true,
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);

-- The site reads and writes these tables from the server only (service role). No browser access.
alter table public.courses enable row level security;
alter table public.instructors enable row level security;

-- Public images for courses and tutors (admins upload, everyone can view).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- ===== 0007_grants.sql =====
-- Table privileges for the Supabase API roles.
-- Newer Supabase projects no longer grant these automatically on tables created by SQL,
-- which shows up as "permission denied for table profiles". RLS still decides which rows each user sees.
grant usage on schema public to anon, authenticated, service_role;

-- Server code (secret / service_role key): full access, RLS bypassed.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Signed-in members: only what the RLS policies allow (own profile, own orders and enrollments).
grant select, insert, update on public.profiles to authenticated;
grant select on public.orders, public.enrollments to authenticated;
grant execute on function public.is_admin() to authenticated;

-- courses / instructors stay server-only (no grants to anon or authenticated).

-- ===== 0008_course_files.sql =====
-- Private PDF handouts per course. Admins upload from /admin; learners get short-lived signed links
-- created on the server only after their enrollment is checked.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('course-files', 'course-files', false, 52428800, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "course files admin select" on storage.objects;
create policy "course files admin select" on storage.objects for select to authenticated
  using (bucket_id = 'course-files' and public.is_admin());
drop policy if exists "course files admin insert" on storage.objects;
create policy "course files admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'course-files' and public.is_admin());
drop policy if exists "course files admin update" on storage.objects;
create policy "course files admin update" on storage.objects for update to authenticated
  using (bucket_id = 'course-files' and public.is_admin());
drop policy if exists "course files admin delete" on storage.objects;
create policy "course files admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'course-files' and public.is_admin());

-- ===== 0009_devices.sql =====
-- Device limits for watching lessons: at most 2 registered devices per member,
-- and only one device playing at a time. All reads and writes go through the server (service role).
create table if not exists public.user_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  device_key text not null,
  label text not null default '',
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (user_id, device_key)
);
create index if not exists user_devices_user_idx on public.user_devices (user_id);
alter table public.user_devices enable row level security;

-- Which device is allowed to play right now (newest claim wins).
create table if not exists public.playback_locks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  device_key text not null,
  claimed_at timestamptz not null default now()
);
alter table public.playback_locks enable row level security;

grant all on public.user_devices, public.playback_locks to service_role;

-- Admin lookup of a member by email (server only).
create or replace function public.user_id_by_email(p_email text)
returns uuid
language sql
security definer
set search_path = ''
stable
as $$
  select id from auth.users where lower(email) = lower(trim(p_email)) limit 1;
$$;
revoke all on function public.user_id_by_email(text) from public, anon, authenticated;
grant execute on function public.user_id_by_email(text) to service_role;

-- ===== 0010_site_settings_contact.sql =====
-- Editable site settings (social links, contact details) and messages from the contact form.
create table if not exists public.site_settings (
  id text primary key default 'main',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text not null,
  email text not null,
  phone text not null default '',
  topic text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new', 'read')),
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);
alter table public.contact_messages enable row level security;

-- Server only (service role); no browser access.
grant all on public.site_settings, public.contact_messages to service_role;
