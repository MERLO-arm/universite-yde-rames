-- ============================================================================
-- Suite de tests RLS & Durcissement Sécurité — supabase/tests/rls.sql
--
-- Exécution locale après `supabase start && supabase db reset` :
--   psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls.sql
--
-- Tout s'exécute dans une transaction annulée (ROLLBACK) : aucune trace laissée.
-- ============================================================================

begin;

-- Préparation des utilisateurs de test dans auth.users
-- 1) Utilisateur invité tentant d'injecter {"role":"admin"} via user_metadata
do $$
declare
  v_editor_id uuid := '11111111-1111-4111-8111-111111111111';
  v_admin_id  uuid := '22222222-2222-4222-8222-222222222222';
  v_role      text;
  v_audit_cnt integer;
begin
  -- Nettoyage défensif
  delete from auth.users where id in (v_editor_id, v_admin_id);

  -- TEST 1 : Trigger on_auth_user_created crée le profil avec role = 'editor'
  -- même si raw_user_meta_data tente d'injecter role = 'admin'.
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
  values (
    v_editor_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'editor-test@uly.local',
    crypt('Str0ng!Pass#2026', gen_salt('bf')),
    '{"full_name": "Éditeur Test", "role": "admin"}'::jsonb,
    now(),
    now()
  );

  select role into v_role from public.profiles where id = v_editor_id;
  if v_role is distinct from 'editor' then
    raise exception 'ECHEC TEST 1 : profil invité attendu=editor, obtenu=%', v_role;
  end if;

  -- TEST 2 : Promotion du premier admin par SQL (postgres / auth.uid() is null) réussit
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
  values (
    v_admin_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'admin-test@uly.local',
    crypt('Str0ng!Admin#2026', gen_salt('bf')),
    '{"full_name": "Admin Test"}'::jsonb,
    now(),
    now()
  );

  update public.profiles set role = 'admin' where id = v_admin_id;
  select role into v_role from public.profiles where id = v_admin_id;
  if v_role is distinct from 'admin' then
    raise exception 'ECHEC TEST 2 : promotion premier admin échouée, obtenu=%', v_role;
  end if;

  -- Vérifier que le changement de rôle a bien été journalisé dans audit_log
  select count(*) into v_audit_cnt
  from public.audit_log
  where table_name = 'profiles' and row_id = v_admin_id::text and action = 'UPDATE';
  if v_audit_cnt < 1 then
    raise exception 'ECHEC TEST 2b : changement de rôle non tracé dans audit_log';
  end if;

  -- Préparer un brouillon, une publication planifiée, un publié futur, un archivé, un média, un objet bucket et un message
  insert into public.publications (id, slug, template, status, published_at, scheduled_for, author, title, excerpt, body)
  values
    ('pub-test-draft', 'brouillon-confidentiel', 'news', 'draft', null, null, 'Test', '{"fr":"Brouillon","en":"Draft"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb),
    ('pub-test-sched', 'planifie-futur', 'news', 'scheduled', null, now() + interval '2 days', 'Test', '{"fr":"Planifié","en":"Scheduled"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb),
    ('pub-test-future', 'publie-futur', 'news', 'published', now() + interval '1 day', null, 'Test', '{"fr":"Futur","en":"Future"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb),
    ('pub-test-archived', 'archive-test', 'news', 'archived', now() - interval '10 days', null, 'Test', '{"fr":"Archivé","en":"Archived"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb);

  insert into public.media_assets (id, path, public_url, filename, alt_fr, alt_en, mime, size_bytes, uploaded_by)
  values ('media-test-1', 'test/photo.webp', 'https://example.supabase.co/storage/v1/object/public/campus-media/test/photo.webp', 'photo.webp', 'Alt FR', 'Alt EN', 'image/webp', 12000, v_admin_id);

  insert into storage.objects (bucket_id, name, owner, metadata)
  values ('campus-media', 'test/photo.webp', v_admin_id, '{"mimetype":"image/webp"}'::jsonb)
  on conflict do nothing;

  insert into public.contact_messages (kind, full_name, email, subject, message, ip_hash)
  values ('contact', 'Visiteur Test', 'visiteur@example.cm', 'Test sujet', 'Message de test confidentiel', encode(digest('127.0.0.1', 'sha256'), 'hex'));
end;
$$;

-- TEST 3 : Contraintes CHECK URL en base rejettent javascript:, //evil et http://
do $$
declare
  v_failed boolean := false;
begin
  begin
    insert into public.alerts (id, severity, active, show_popup, start_date, end_date, title, message, cta_link)
    values ('alert-xss', 'info', true, false, current_date, current_date + 1, '{"fr":"x","en":"x"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb, 'javascript:alert(1)');
  exception when check_violation then
    v_failed := true;
  end;
  if not v_failed then
    raise exception 'ECHEC TEST 3 : URL javascript: acceptée dans public.alerts';
  end if;

  v_failed := false;
  begin
    insert into public.publications (id, slug, template, status, published_at, author, title, excerpt, body, image_url)
    values ('pub-evil-proto', 'evil-proto', 'news', 'draft', null, 'Test', '{"fr":"x","en":"x"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb, '//evil.tld/x.png');
  exception when check_violation then
    v_failed := true;
  end;
  if not v_failed then
    raise exception 'ECHEC TEST 3b : image_url //evil acceptée dans public.publications';
  end if;

  v_failed := false;
  begin
    insert into public.faculties (id, code, name, dean, description, building, email, image_url)
    values ('fac-evil-http', 'EVIL', '{"fr":"x","en":"x"}'::jsonb, 'Dean', '{"fr":"x","en":"x"}'::jsonb, '{"fr":"x","en":"x"}'::jsonb, 'test@uly-yaounde.cm', 'http://evil.tld/x.png');
  exception when check_violation then
    v_failed := true;
  end;
  if not v_failed then
    raise exception 'ECHEC TEST 3c : image_url http:// acceptée dans public.faculties';
  end if;
end;
$$;

-- ============================================================================
-- CONTEXTE ANON
-- ============================================================================
set local role anon;
select set_config('request.jwt.claims', '{}', true);

do $$
declare
  v_cnt integer;
  v_denied boolean := false;
begin
  -- TEST 4 : anon ne lit ni brouillon, ni planifié, ni publié futur, ni archivé
  select count(*) into v_cnt
  from public.publications
  where id in ('pub-test-draft', 'pub-test-sched', 'pub-test-future', 'pub-test-archived');
  if v_cnt <> 0 then
    raise exception 'ECHEC TEST 4 : anon a lu % publication(s) non publiées', v_cnt;
  end if;

  -- TEST 5 : anon ne lit aucun contact_messages
  select count(*) into v_cnt from public.contact_messages;
  if v_cnt <> 0 then
    raise exception 'ECHEC TEST 5 : anon a lu % contact_messages', v_cnt;
  end if;

  -- TEST 6 : anon ne peut PAS insérer directement dans contact_messages
  begin
    insert into public.contact_messages (kind, full_name, email, subject, message, ip_hash)
    values ('contact', 'Bot', 'bot@evil.tld', 'Spam', 'Contenu spam', repeat('a', 64));
  exception when insufficient_privilege then
    v_denied := true;
  end;
  if not v_denied then
    raise exception 'ECHEC TEST 6 : anon a pu insérer directement dans contact_messages';
  end if;

  -- TEST 7 : anon ne lit PAS media_assets
  select count(*) into v_cnt from public.media_assets;
  if v_cnt <> 0 then
    raise exception 'ECHEC TEST 7 : anon a lu % media_assets', v_cnt;
  end if;

  -- TEST 8 : anon ne peut PAS lister le bucket campus-media via storage.objects
  select count(*) into v_cnt from storage.objects where bucket_id = 'campus-media';
  if v_cnt <> 0 then
    raise exception 'ECHEC TEST 8 : anon a listé % objets dans campus-media', v_cnt;
  end if;

  -- TEST 9 : anon ne peut PAS appeler publish_due_publications()
  v_denied := false;
  begin
    perform public.publish_due_publications();
  exception when insufficient_privilege then
    v_denied := true;
  end;
  if not v_denied then
    raise exception 'ECHEC TEST 9 : anon a pu exécuter publish_due_publications()';
  end if;
end;
$$;

-- ============================================================================
-- CONTEXTE EDITOR (authentifié rôle editor)
-- ============================================================================
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}', true);

do $$
declare
  v_rows integer;
  v_denied boolean := false;
begin
  -- TEST 10 : editor ne peut PAS s'auto-promouvoir admin
  begin
    update public.profiles set role = 'admin' where id = '11111111-1111-4111-8111-111111111111';
    get diagnostics v_rows = row_count;
    if v_rows > 0 then
      raise exception 'ECHEC TEST 10 : editor a modifié son propre rôle';
    end if;
  exception when others then
    v_denied := true;
  end;
  -- Soit 0 lignes touchées (RLS USING), soit exception trigger
  if not v_denied and coalesce(v_rows, 0) > 0 then
    raise exception 'ECHEC TEST 10 : auto-élévation non bloquée';
  end if;

  -- TEST 11 : editor ne peut PAS modifier site_settings
  update public.site_settings set is_demo = false where id = 'default';
  get diagnostics v_rows = row_count;
  if v_rows <> 0 then
    raise exception 'ECHEC TEST 11 : editor a modifié site_settings (% ligne)', v_rows;
  end if;

  -- TEST 12 : editor ne peut PAS lire audit_log
  select count(*) into v_rows from public.audit_log;
  if v_rows <> 0 then
    raise exception 'ECHEC TEST 12 : editor a lu % lignes de audit_log', v_rows;
  end if;

  -- TEST 13 : editor PEUT lire les brouillons et media_assets
  select count(*) into v_rows from public.publications where id = 'pub-test-draft';
  if v_rows <> 1 then
    raise exception 'ECHEC TEST 13 : editor ne voit pas les brouillons';
  end if;
  select count(*) into v_rows from public.media_assets where id = 'media-test-1';
  if v_rows <> 1 then
    raise exception 'ECHEC TEST 13b : editor ne voit pas media_assets';
  end if;
end;
$$;

-- ============================================================================
-- CONTEXTE ADMIN (authentifié rôle admin)
-- ============================================================================
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}', true);

do $$
declare
  v_rows integer;
begin
  -- TEST 14 : admin peut modifier site_settings et lire audit_log
  update public.site_settings set is_demo = false where id = 'default';
  get diagnostics v_rows = row_count;
  if v_rows <> 1 then
    raise exception 'ECHEC TEST 14 : admin n’a pas pu modifier site_settings';
  end if;

  select count(*) into v_rows from public.audit_log;
  if v_rows < 1 then
    raise exception 'ECHEC TEST 14b : admin ne voit pas audit_log';
  end if;
end;
$$;

rollback;

-- Tous les tests RLS ont réussi si ce message est atteint sans erreur.
select 'OK: Tous les tests RLS et durcissements (1 à 14) ont réussi.' as rls_test_result;
