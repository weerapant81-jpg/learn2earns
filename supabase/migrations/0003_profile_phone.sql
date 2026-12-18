-- Learn2earns: phone number on the learner profile, and names from Google / Apple sign-in.
-- Run after 0002_refunds.sql: Dashboard > SQL Editor > paste this file > Run.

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
