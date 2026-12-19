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
