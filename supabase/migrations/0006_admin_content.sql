-- Learn2earns: admin role and editable content (courses, lessons, tutors). Safe to run more than once.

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
