-- Learn2earns: members, orders and course access.
-- Safe to run more than once. Run in Supabase: Dashboard > SQL Editor > paste this file > Run.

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
