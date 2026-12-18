-- Learn2earns: profile photo, address and tax-invoice details. Safe to run more than once.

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
