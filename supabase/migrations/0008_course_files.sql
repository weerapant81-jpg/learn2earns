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
