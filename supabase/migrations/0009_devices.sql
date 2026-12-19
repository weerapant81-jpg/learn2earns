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
