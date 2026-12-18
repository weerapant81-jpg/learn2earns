-- Learn2earns: full database setup in one file (0001 + 0002 + 0003 + backfill).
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
