-- ============================================================================
-- Migration 0002 : Cron de publication automatique, purge RGPD & Bucket Storage
-- ============================================================================

-- 1. Publication automatique des contenus planifiés chaque minute
create or replace function public.publish_due_publications()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  update public.publications
  set status = 'published',
      published_at = coalesce(scheduled_for, now()),
      updated_at = now()
  where status = 'scheduled'
    and scheduled_for is not null
    and scheduled_for <= now();

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- 2. Purge planifiée des messages de contact > 12 mois (conservation limitée)
create or replace function public.purge_expired_contact_messages()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  delete from public.contact_messages
  where created_at < now() - interval '12 months';

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- Planification pg_cron idempotente (supprime l'ancien job si même nom)
do $$
declare
  v_job_id bigint;
begin
  select jobid into v_job_id from cron.job where jobname = 'publish-scheduled-publications';
  if v_job_id is not null then
    perform cron.unschedule(v_job_id);
  end if;
  perform cron.schedule(
    'publish-scheduled-publications',
    '* * * * *',
    $job$select public.publish_due_publications();$job$
  );

  select jobid into v_job_id from cron.job where jobname = 'purge-expired-contact-messages';
  if v_job_id is not null then
    perform cron.unschedule(v_job_id);
  end if;
  perform cron.schedule(
    'purge-expired-contact-messages',
    '0 3 * * 0',
    $job$select public.purge_expired_contact_messages();$job$
  );
end;
$$;

-- 3. Bucket Storage `campus-media` (5 Mo max, JPEG / PNG / WebP uniquement, pas de SVG)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'campus-media',
  'campus-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "campus_media_staff_insert" on storage.objects;
create policy "campus_media_staff_insert"
  on storage.objects for insert
  with check (bucket_id = 'campus-media' and (select public.is_staff()));

drop policy if exists "campus_media_staff_update" on storage.objects;
create policy "campus_media_staff_update"
  on storage.objects for update
  using (bucket_id = 'campus-media' and (select public.is_staff()))
  with check (bucket_id = 'campus-media' and (select public.is_staff()));

drop policy if exists "campus_media_staff_delete" on storage.objects;
create policy "campus_media_staff_delete"
  on storage.objects for delete
  using (bucket_id = 'campus-media' and (select public.is_staff()));
