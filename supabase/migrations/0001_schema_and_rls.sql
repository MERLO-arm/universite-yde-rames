-- ============================================================================
-- Migration 0001 : Schéma institutionnel, profils RBAC, audit & RLS
--
-- NOTE IMPORTANTE SUR LE MULTI-TENANT :
-- La colonne `tenant_id` et la table `tenants` sont présentes à titre
-- préparatoire uniquement. Dans cette version, les clés primaires text sont
-- globales et les policies RLS n'isolent PAS plusieurs tenants entre eux :
-- le schéma est MONO-TENANT en production tant que les clés composites et
-- prédicats tenant_id ne sont pas implémentés.
-- ============================================================================

create extension if not exists pgcrypto;
create extension if not exists pg_cron;

-- ============================================================================
-- 1. TENANTS (préparatoire — mono-tenant actif)
-- ============================================================================
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(slug) between 2 and 64 and slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 2 and 200),
  created_at timestamptz not null default now()
);

insert into public.tenants (id, slug, name)
values ('00000000-0000-4000-8000-000000000001', 'uly-yaounde', 'Université Lumière de Yaoundé')
on conflict (id) do nothing;

-- ============================================================================
-- 2. PROFILS & RÔLES (RBAC EN BASE)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  full_name text not null default '' check (char_length(full_name) <= 160),
  title text not null default '' check (char_length(title) <= 160),
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role in ('admin', 'editor')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

-- Trigger initial (durci en SECURITY INVOKER dans 0003_hardening.sql)
create or replace function public.guard_profile_role_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is null and current_user in ('postgres', 'supabase_admin', 'service_role') then
      return new;
    end if;
    if not (select public.is_admin()) or auth.uid() = old.id then
      raise exception 'Modification du rôle interdite';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_guard_role on public.profiles;
create trigger trg_profiles_guard_role
before update on public.profiles
for each row execute function public.guard_profile_role_change();

-- ============================================================================
-- 3. UPDATED_AT & JOURNAL D'AUDIT
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  actor uuid references auth.users(id) on delete set null,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  table_name text not null,
  row_id text not null,
  diff jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.record_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row_id text;
  v_tenant uuid;
  v_diff jsonb;
begin
  if tg_op = 'DELETE' then
    v_row_id := coalesce(old.id::text, '');
    v_tenant := old.tenant_id;
    v_diff := jsonb_build_object('before', to_jsonb(old));
  elsif tg_op = 'INSERT' then
    v_row_id := coalesce(new.id::text, '');
    v_tenant := new.tenant_id;
    v_diff := jsonb_build_object('after', to_jsonb(new));
  else
    v_row_id := coalesce(new.id::text, '');
    v_tenant := new.tenant_id;
    v_diff := jsonb_build_object('before', to_jsonb(old), 'after', to_jsonb(new));
  end if;

  insert into public.audit_log (tenant_id, actor, action, table_name, row_id, diff)
  values (v_tenant, auth.uid(), tg_op, tg_table_name, v_row_id, v_diff);

  return coalesce(new, old);
end;
$$;

-- ============================================================================
-- 4. TABLES DE CONTENU MÉTIER
-- ============================================================================
create table if not exists public.site_settings (
  id text primary key default 'default',
  tenant_id uuid not null unique default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  is_demo boolean not null default true,
  identity jsonb not null default '{}'::jsonb,
  colors jsonb not null default '{}'::jsonb,
  contact jsonb not null default '{}'::jsonb,
  social jsonb not null default '{}'::jsonb,
  seo jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.page_sections (
  id text primary key,
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  page text not null check (page in ('home', 'about', 'admissions', 'research_campus', 'legal')),
  section_key text not null check (char_length(section_key) between 1 and 80),
  content jsonb not null default '{}'::jsonb,
  block_order integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (tenant_id, page, section_key)
);

create table if not exists public.faculties (
  id text primary key,
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  code text not null check (char_length(code) between 2 and 16),
  name jsonb not null,
  dean text not null check (char_length(dean) <= 160),
  description jsonb not null,
  building jsonb not null,
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  image_url text not null default '' check (char_length(image_url) <= 2048),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.programs (
  id text primary key,
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  slug text not null check (char_length(slug) between 2 and 160 and slug ~ '^[a-z0-9-]+$'),
  faculty_id text not null references public.faculties(id) on delete restrict,
  level text not null check (level in ('Licence', 'Master', 'Doctorat', 'Ingénieur')),
  title jsonb not null,
  duration jsonb not null,
  language jsonb not null,
  credits text not null check (char_length(credits) <= 40),
  tuition_yearly_fcfa integer not null default 0 check (tuition_yearly_fcfa >= 0),
  summary jsonb not null,
  objectives jsonb not null,
  prerequisites jsonb not null,
  curriculum jsonb not null default '[]'::jsonb,
  careers jsonb not null default '[]'::jsonb,
  coordinator text not null check (char_length(coordinator) <= 160),
  image_url text not null default '' check (char_length(image_url) <= 2048),
  updated_at timestamptz not null default now(),
  unique (tenant_id, slug)
);

create table if not exists public.governance_members (
  id text primary key,
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  name text not null check (char_length(name) <= 160),
  role jsonb not null,
  department jsonb not null,
  bio jsonb not null,
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  image_url text check (image_url is null or char_length(image_url) <= 2048),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.timeline_events (
  id text primary key,
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  year text not null check (char_length(year) between 4 and 12),
  decade text not null check (char_length(decade) between 4 and 12),
  title jsonb not null,
  summary jsonb not null,
  details jsonb not null,
  image_url text check (image_url is null or char_length(image_url) <= 2048),
  image_caption jsonb,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.publications (
  id text primary key,
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  slug text not null check (char_length(slug) between 2 and 180 and slug ~ '^[a-z0-9-]+$'),
  template text not null check (template in ('news', 'event', 'communique', 'call', 'results')),
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published', 'archived')),
  featured boolean not null default false,
  published_at timestamptz not null default now(),
  scheduled_for timestamptz,
  author text not null check (char_length(author) <= 160),
  title jsonb not null,
  excerpt jsonb not null,
  body jsonb not null,
  image_url text not null default '' check (char_length(image_url) <= 2048),
  image_alt jsonb not null default '{"fr":"","en":""}'::jsonb,
  template_meta jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (tenant_id, slug)
);

create table if not exists public.alerts (
  id text primary key,
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  severity text not null check (severity in ('info', 'important', 'urgence')),
  active boolean not null default false,
  show_popup boolean not null default false,
  start_date date not null,
  end_date date not null,
  title jsonb not null,
  message jsonb not null,
  cta_label jsonb,
  cta_link text check (cta_link is null or char_length(cta_link) <= 500),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create table if not exists public.media_assets (
  id text primary key,
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  path text not null unique check (char_length(path) between 1 and 500),
  public_url text not null check (char_length(public_url) <= 2048),
  filename text not null check (char_length(filename) between 1 and 255),
  alt_fr text not null default '' check (char_length(alt_fr) <= 300),
  alt_en text not null default '' check (char_length(alt_en) <= 300),
  mime text not null check (mime in ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 5242880),
  width integer,
  height integer,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default '00000000-0000-4000-8000-000000000001' references public.tenants(id),
  kind text not null check (kind in ('contact', 'admission')),
  full_name text not null check (char_length(trim(full_name)) between 2 and 160),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 40),
  subject text not null check (char_length(trim(subject)) between 2 and 200),
  program_interest text check (program_interest is null or char_length(program_interest) <= 250),
  message text not null check (char_length(trim(message)) between 5 and 5000),
  read boolean not null default false,
  ip_hash text not null check (char_length(ip_hash) = 64),
  created_at timestamptz not null default now()
);

-- Index opérationnels
create index if not exists idx_publications_status_pub on public.publications(tenant_id, status, published_at desc);
create index if not exists idx_publications_scheduled on public.publications(scheduled_for) where status = 'scheduled';
create index if not exists idx_alerts_active_dates on public.alerts(tenant_id, active, start_date, end_date);
create index if not exists idx_contact_messages_rate on public.contact_messages(ip_hash, created_at desc);
create index if not exists idx_audit_log_created on public.audit_log(created_at desc);

-- ============================================================================
-- 5. TRIGGERS UPDATED_AT & AUDIT_LOG DE BASE
-- ============================================================================
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger trg_site_settings_updated before update on public.site_settings for each row execute function public.set_updated_at();
create trigger trg_page_sections_updated before update on public.page_sections for each row execute function public.set_updated_at();
create trigger trg_faculties_updated before update on public.faculties for each row execute function public.set_updated_at();
create trigger trg_programs_updated before update on public.programs for each row execute function public.set_updated_at();
create trigger trg_governance_updated before update on public.governance_members for each row execute function public.set_updated_at();
create trigger trg_timeline_updated before update on public.timeline_events for each row execute function public.set_updated_at();
create trigger trg_publications_updated before update on public.publications for each row execute function public.set_updated_at();
create trigger trg_alerts_updated before update on public.alerts for each row execute function public.set_updated_at();
create trigger trg_media_updated before update on public.media_assets for each row execute function public.set_updated_at();

create trigger trg_audit_publications after insert or update or delete on public.publications for each row execute function public.record_audit_log();
create trigger trg_audit_site_settings after insert or update or delete on public.site_settings for each row execute function public.record_audit_log();
create trigger trg_audit_alerts after insert or update or delete on public.alerts for each row execute function public.record_audit_log();
create trigger trg_audit_media after insert or update or delete on public.media_assets for each row execute function public.record_audit_log();

-- ============================================================================
-- 6. ROW LEVEL SECURITY (ACTIVÉE PARTOUT)
-- ============================================================================
alter table public.tenants enable row level security;
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.page_sections enable row level security;
alter table public.faculties enable row level security;
alter table public.programs enable row level security;
alter table public.governance_members enable row level security;
alter table public.timeline_events enable row level security;
alter table public.publications enable row level security;
alter table public.alerts enable row level security;
alter table public.media_assets enable row level security;
alter table public.contact_messages enable row level security;
alter table public.audit_log enable row level security;

-- tenants : lecture publique
create policy "tenants_public_read" on public.tenants for select using (true);

-- profiles : lecture propre profil ou admin ; écriture réservée admin
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or (select public.is_admin()));
create policy "profiles_admin_insert" on public.profiles
  for insert with check ((select public.is_admin()));
create policy "profiles_admin_update" on public.profiles
  for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "profiles_admin_delete" on public.profiles
  for delete using ((select public.is_admin()) and auth.uid() <> id);

-- site_settings : lecture publique ; écriture RÉSERVÉE AUX ADMINS
create policy "site_settings_public_read" on public.site_settings for select using (true);
create policy "site_settings_admin_write" on public.site_settings
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- Tables de contenu : lecture publique, écriture staff (admin + editor)
create policy "page_sections_public_read" on public.page_sections for select using (true);
create policy "page_sections_staff_write" on public.page_sections
  for all using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "faculties_public_read" on public.faculties for select using (true);
create policy "faculties_staff_write" on public.faculties
  for all using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "programs_public_read" on public.programs for select using (true);
create policy "programs_staff_write" on public.programs
  for all using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "governance_public_read" on public.governance_members for select using (true);
create policy "governance_staff_write" on public.governance_members
  for all using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "timeline_public_read" on public.timeline_events for select using (true);
create policy "timeline_staff_write" on public.timeline_events
  for all using ((select public.is_staff())) with check ((select public.is_staff()));

-- media_assets : accès staff uniquement (couvre select + écriture ; pas d'exposition de uploaded_by à anon)
create policy "media_staff_write" on public.media_assets
  for all using ((select public.is_staff())) with check ((select public.is_staff()));

-- publications : anon ne voit QUE published et published_at <= now() ; staff voit et écrit tout
create policy "publications_public_published_read" on public.publications
  for select using (
    (select public.is_staff())
    or (status = 'published' and published_at <= now())
  );
create policy "publications_staff_write" on public.publications
  for all using ((select public.is_staff())) with check ((select public.is_staff()));

-- alerts : anon ne voit QUE active dans sa fenêtre (fuseau Africa/Douala renforcé en 0003)
create policy "alerts_public_active_read" on public.alerts
  for select using (
    (select public.is_staff())
    or (active = true and (now() at time zone 'Africa/Douala')::date between start_date and end_date)
  );
create policy "alerts_staff_write" on public.alerts
  for all using ((select public.is_staff())) with check ((select public.is_staff()));

-- contact_messages : AUCUNE insertion directe par anon (Edge Function service_role uniquement)
create policy "messages_staff_read" on public.contact_messages
  for select using ((select public.is_staff()));
create policy "messages_staff_update" on public.contact_messages
  for update using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "messages_admin_delete" on public.contact_messages
  for delete using ((select public.is_admin()));

-- audit_log : lecture admin uniquement ; écriture via triggers SECURITY DEFINER
create policy "audit_log_admin_read" on public.audit_log
  for select using ((select public.is_admin()));
