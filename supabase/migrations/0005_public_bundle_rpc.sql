-- Consolidated read-only public site payload (1 HTTP request instead of 8).
-- SECURITY INVOKER ensures all PostgreSQL RLS policies remain strictly enforced for anon/authenticated.
create or replace function public.get_public_site_data()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select jsonb_build_object(
    'settings', (select to_jsonb(s) from public.site_settings s where s.id = 'default' limit 1),
    'page_sections', coalesce((select jsonb_agg(to_jsonb(ps) order by ps.block_order asc) from public.page_sections ps), '[]'::jsonb),
    'faculties', coalesce((select jsonb_agg(to_jsonb(f) order by f.sort_order asc) from public.faculties f), '[]'::jsonb),
    'programs', coalesce((select jsonb_agg(to_jsonb(p) order by p.id asc) from public.programs p), '[]'::jsonb),
    'governance_members', coalesce((select jsonb_agg(to_jsonb(g) order by g.sort_order asc) from public.governance_members g), '[]'::jsonb),
    'timeline_events', coalesce((select jsonb_agg(to_jsonb(t) order by t.sort_order asc) from public.timeline_events t), '[]'::jsonb),
    'alerts', coalesce((select jsonb_agg(to_jsonb(a) order by a.start_date desc) from public.alerts a), '[]'::jsonb),
    'publications', coalesce((select jsonb_agg(to_jsonb(pub) order by pub.published_at desc nulls last) from public.publications pub), '[]'::jsonb)
  );
$$;

revoke all on function public.get_public_site_data() from public;
grant execute on function public.get_public_site_data() to anon, authenticated;
