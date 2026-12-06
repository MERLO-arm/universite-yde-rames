-- ============================================================================
-- Migration 0004 : Alignement publications.published_at nullable (draft/scheduled)
-- ============================================================================

alter table public.publications
  alter column published_at drop not null;

alter table public.publications
  drop constraint if exists publications_published_requires_date,
  add constraint publications_published_requires_date
  check (status <> 'published' or published_at is not null);
