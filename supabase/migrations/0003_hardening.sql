-- ============================================================================
-- Migration 0003 : Durcissement sécurité (profil auto, garde SECURITY INVOKER,
-- verrouillage RPC cron, suppression listing bucket/media_assets, audit étendu,
-- fuseau Africa/Douala, CHECK URL en base)
-- ============================================================================

-- 1. Profil créé automatiquement à l'invitation (rôle = défaut 'editor', JAMAIS depuis user_metadata)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(left(new.raw_user_meta_data->>'full_name', 160), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 2. Garde de rôle en SECURITY INVOKER pour lire le véritable rôle PostgreSQL appelant
create or replace function public.guard_profile_role_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is null and current_user in ('postgres', 'supabase_admin', 'service_role') then
      return new; -- contextes serveur de confiance (SQL editor, migrations, Dashboard)
    end if;
    if not (select public.is_admin()) or auth.uid() = old.id then
      raise exception 'Modification du rôle interdite';
    end if;
  end if;
  return new;
end;
$$;

-- Pour promouvoir le premier administrateur après invitation dans Supabase Auth :
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = '<EMAIL_ADMIN>');

-- 3. Révocation d'exécution publique sur les fonctions de cron
revoke execute on function public.publish_due_publications() from public, anon, authenticated;
revoke execute on function public.purge_expired_contact_messages() from public, anon, authenticated;

-- 4. Storage : suppression de tout listing anonyme (les URLs directes restent accessibles)
drop policy if exists "campus_media_public_read" on storage.objects;
drop policy if exists "campus_media_staff_read" on storage.objects;
create policy "campus_media_staff_read" on storage.objects
  for select using (bucket_id = 'campus-media' and (select public.is_staff()));

-- 5. media_assets : lecture réservée au staff uniquement (pas d'exposition de uploaded_by à anon)
drop policy if exists "media_public_read" on public.media_assets;

-- 6. Audit étendu sur les tables sensibles
drop trigger if exists trg_audit_profiles on public.profiles;
create trigger trg_audit_profiles   after insert or update or delete on public.profiles      for each row execute function public.record_audit_log();
drop trigger if exists trg_audit_programs on public.programs;
create trigger trg_audit_programs   after insert or update or delete on public.programs      for each row execute function public.record_audit_log();
drop trigger if exists trg_audit_faculties on public.faculties;
create trigger trg_audit_faculties  after insert or update or delete on public.faculties     for each row execute function public.record_audit_log();
drop trigger if exists trg_audit_sections on public.page_sections;
create trigger trg_audit_sections   after insert or update or delete on public.page_sections for each row execute function public.record_audit_log();

-- 7. Fuseau Africa/Douala + évaluation unique (select public.is_staff())
drop policy if exists "alerts_public_active_read" on public.alerts;
create policy "alerts_public_active_read" on public.alerts
  for select using (
    (select public.is_staff())
    or (active = true and (now() at time zone 'Africa/Douala')::date between start_date and end_date)
  );

drop policy if exists "publications_public_published_read" on public.publications;
create policy "publications_public_published_read" on public.publications
  for select using (
    (select public.is_staff())
    or (status = 'published' and published_at <= now())
  );

-- 8. Contraintes CHECK URL en base (défense côté serveur contre javascript:, data:, //evil.tld)
alter table public.alerts
  drop constraint if exists alerts_cta_link_safe,
  add constraint alerts_cta_link_safe
  check (cta_link is null or cta_link = '' or cta_link ~* '^(https://|/[^/]|mailto:|tel:)');

alter table public.publications
  drop constraint if exists publications_image_url_safe,
  add constraint publications_image_url_safe
  check (image_url = '' or image_url ~* '^(https://|/[^/])');

alter table public.programs
  drop constraint if exists programs_image_url_safe,
  add constraint programs_image_url_safe
  check (image_url = '' or image_url ~* '^(https://|/[^/])');

alter table public.faculties
  drop constraint if exists faculties_image_url_safe,
  add constraint faculties_image_url_safe
  check (image_url = '' or image_url ~* '^(https://|/[^/])');

alter table public.governance_members
  drop constraint if exists governance_image_url_safe,
  add constraint governance_image_url_safe
  check (image_url is null or image_url = '' or image_url ~* '^(https://|/[^/])');

alter table public.timeline_events
  drop constraint if exists timeline_image_url_safe,
  add constraint timeline_image_url_safe
  check (image_url is null or image_url = '' or image_url ~* '^(https://|/[^/])');
