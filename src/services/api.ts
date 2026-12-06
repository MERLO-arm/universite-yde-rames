import type { SupabaseClient } from '@supabase/supabase-js';
import {
  getSupabaseClientAsync,
  isDemoMode,
  isSupabaseConfigured,
  shouldBootstrapSupabaseAuth,
  supabaseAnonKey,
  supabaseUrl,
} from '../lib/supabase';
import type {
  AdminRole,
  AdminUser,
  ContactSubmissionPayload,
  LocalizedText,
  MediaItem,
  SiteData,
} from '../types/cms';
import { validateAndOptimizeImage } from '../utils/fileUpload';
import {
  createEmptySiteData,
  mapAppAlertToDb,
  mapAppFacultyToDb,
  mapAppGovernanceToDb,
  mapAppProgramToDb,
  mapAppPublicationToDb,
  mapAppSettingsToDb,
  mapAppTimelineToDb,
  mapDbAlertToApp,
  mapDbFacultyToApp,
  mapDbGovernanceToApp,
  mapDbMediaToApp,
  mapDbMessageToApp,
  mapDbProgramToApp,
  mapDbPublicationToApp,
  mapDbSettingsToApp,
  mapDbTimelineToApp,
  mergePageSectionsIntoSiteData,
  type DbAlertRow,
  type DbContactMessageRow,
  type DbFacultyRow,
  type DbGovernanceRow,
  type DbMediaAssetRow,
  type DbPageSectionRow,
  type DbProgramRow,
  type DbPublicationRow,
  type DbSiteSettingsRow,
  type DbTimelineRow,
} from './mappers';

const CAMPUS_MEDIA_BUCKET = 'campus-media';

/**
 * Formats Postgres / PostgREST / RLS errors into clear French messages for the CMS UI.
 */
function formatSupabaseError(err: unknown, fallback: string): string {
  if (!err || typeof err !== 'object') return fallback;
  const e = err as { code?: string; message?: string; status?: number };
  const msg = (e.message || '').toLowerCase();
  if (e.code === '42501' || msg.includes('row-level security') || msg.includes('permission denied')) {
    return 'Action refusée par les politiques de sécurité (droits insuffisants pour votre rôle).';
  }
  if (e.code === '23514' || msg.includes('check constraint')) {
    return 'Enregistrement refusé : vérifiez les formats de dates, d’URLs (https:// ou /chemin) ou de champs obligatoires.';
  }
  if (e.code === '23505') {
    return 'Un élément avec ce même identifiant ou slug existe déjà.';
  }
  if (e.code === '22007') {
    return 'Format de date invalide. Vérifiez les champs de date saisis.';
  }
  return e.message || fallback;
}

async function fetchProfileForSession(client: SupabaseClient): Promise<AdminUser | null> {
  const {
    data: { session },
    error: sessionError,
  } = await client.auth.getSession();
  if (sessionError || !session?.user) return null;

  const { data: profile, error: profileError } = await client
    .from('profiles')
    .select('id, full_name, title, role')
    .eq('id', session.user.id)
    .maybeSingle();

  if (profileError || !profile) return null;
  if (profile.role !== 'admin' && profile.role !== 'editor') return null;

  const { data: aal } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
    return null;
  }

  const role: AdminRole = profile.role;
  return {
    id: profile.id,
    email: session.user.email || '',
    name: profile.full_name || session.user.email || 'Équipe éditoriale',
    role,
    title:
      profile.title ||
      (role === 'admin'
        ? 'Administrateur (Accès complet)'
        : 'Éditeur (Contenus & Publications)'),
  };
}

interface RawPublicBundle {
  settings?: DbSiteSettingsRow | null;
  page_sections?: DbPageSectionRow[] | null;
  faculties?: DbFacultyRow[] | null;
  programs?: DbProgramRow[] | null;
  governance_members?: DbGovernanceRow[] | null;
  timeline_events?: DbTimelineRow[] | null;
  alerts?: DbAlertRow[] | null;
  publications?: DbPublicationRow[] | null;
}

function assembleSiteDataFromRaw(raw: RawPublicBundle): SiteData {
  const base = createEmptySiteData();
  base.settings = mapDbSettingsToApp(raw.settings ?? null, base.settings);
  base.faculties = (raw.faculties ?? []).map(mapDbFacultyToApp);
  base.programs = (raw.programs ?? []).map(mapDbProgramToApp);
  base.about.governance = (raw.governance_members ?? []).map(mapDbGovernanceToApp);
  base.about.timeline = (raw.timeline_events ?? []).map(mapDbTimelineToApp);
  base.alerts = (raw.alerts ?? []).map(mapDbAlertToApp);
  base.publications = (raw.publications ?? []).map(mapDbPublicationToApp);

  const mergedSections = mergePageSectionsIntoSiteData(base, raw.page_sections ?? []);
  base.home = mergedSections.home;
  base.about = {
    ...mergedSections.about,
    timeline: base.about.timeline,
    governance: base.about.governance,
  };
  base.admissions = mergedSections.admissions;
  base.researchCampus = mergedSections.researchCampus;
  base.legal = mergedSections.legal;
  return base;
}

/**
 * Fetches all public portal data in a single simple GET request (no CORS preflight, no SDK bundle).
 * Falls back to the multi-table client loader if the RPC is unavailable.
 */
async function fetchPublicSiteDataFast(): Promise<SiteData> {
  let baseOrigin = supabaseUrl.replace(/\/+$/, '');
  try {
    baseOrigin = new URL(supabaseUrl).origin;
  } catch {
    // keep normalized url
  }
  const endpoint = `${baseOrigin}/rest/v1/rpc/get_public_site_data?apikey=${encodeURIComponent(supabaseAnonKey)}`;
  const res = await fetch(endpoint, { mode: 'cors', credentials: 'same-origin' });
  if (res.ok) {
    const raw = (await res.json()) as RawPublicBundle | null;
    if (raw && typeof raw === 'object') {
      return assembleSiteDataFromRaw(raw);
    }
  }
  const client = await getSupabaseClientAsync();
  if (!client) {
    throw new Error('Impossible de charger les données institutionnelles.');
  }
  return loadSupabaseSiteData(client, false);
}

let prefetchedPublicData: Promise<SiteData | null> | null =
  typeof window !== 'undefined' && isSupabaseConfigured && !shouldBootstrapSupabaseAuth()
    ? fetchPublicSiteDataFast().catch(() => null)
    : null;

async function loadSupabaseSiteData(client: SupabaseClient, includeStaffTables: boolean): Promise<SiteData> {
  const [
    settingsRes,
    sectionsRes,
    facultiesRes,
    programsRes,
    governanceRes,
    timelineRes,
    alertsRes,
    publicationsRes,
  ] = await Promise.all([
    client.from('site_settings').select('*').eq('id', 'default').maybeSingle(),
    client.from('page_sections').select('*').order('block_order', { ascending: true }),
    client.from('faculties').select('*').order('sort_order', { ascending: true }),
    client.from('programs').select('*').order('id', { ascending: true }),
    client.from('governance_members').select('*').order('sort_order', { ascending: true }),
    client.from('timeline_events').select('*').order('sort_order', { ascending: true }),
    client.from('alerts').select('*').order('start_date', { ascending: false }),
    client.from('publications').select('*').order('published_at', { ascending: false, nullsFirst: false }),
  ]);

  if (settingsRes.error) throw settingsRes.error;
  if (sectionsRes.error) throw sectionsRes.error;

  const base = assembleSiteDataFromRaw({
    settings: (settingsRes.data as DbSiteSettingsRow | null) ?? null,
    page_sections: (sectionsRes.data as DbPageSectionRow[] | null) ?? [],
    faculties: (facultiesRes.data as DbFacultyRow[] | null) ?? [],
    programs: (programsRes.data as DbProgramRow[] | null) ?? [],
    governance_members: (governanceRes.data as DbGovernanceRow[] | null) ?? [],
    timeline_events: (timelineRes.data as DbTimelineRow[] | null) ?? [],
    alerts: (alertsRes.data as DbAlertRow[] | null) ?? [],
    publications: (publicationsRes.data as DbPublicationRow[] | null) ?? [],
  });

  // Staff-only tables (RLS restricts media_assets & contact_messages to staff)
  if (includeStaffTables) {
    const [mediaRes, messagesRes] = await Promise.all([
      client.from('media_assets').select('*').order('created_at', { ascending: false }),
      client.from('contact_messages').select('*').order('created_at', { ascending: false }),
    ]);
    if (!mediaRes.error && mediaRes.data) {
      base.media = (mediaRes.data as DbMediaAssetRow[]).map(mapDbMediaToApp);
    }
    if (!messagesRes.error && messagesRes.data) {
      base.messages = (messagesRes.data as DbContactMessageRow[]).map(mapDbMessageToApp);
    }
  }

  return base;
}

function stableJson(value: unknown): string {
  return JSON.stringify(value);
}

/**
 * Performs targeted table upserts/deletes by diffing `next` against `prev`.
 * Avoids rewriting untouched tables and ensures RLS policies (e.g. admin-only site_settings)
 * are evaluated cleanly per mutated entity.
 */
async function syncSiteDataDiffToSupabase(
  client: SupabaseClient,
  next: SiteData,
  prev?: SiteData
): Promise<{ ok: boolean; error?: string }> {
  try {
    // 1. Site settings (admin-only under RLS)
    if (!prev || stableJson(next.settings) !== stableJson(prev.settings)) {
      const row = mapAppSettingsToDb(next.settings);
      const { error } = await client.from('site_settings').upsert(row, { onConflict: 'id' });
      if (error) return { ok: false, error: formatSupabaseError(error, 'Impossible de sauvegarder les réglages.') };
    }

    // 2. Page sections
    const sectionChecks: Array<{
      id: string;
      page: DbPageSectionRow['page'];
      changed: boolean;
      content: unknown;
    }> = [
      {
        id: 'sec-home-main',
        page: 'home',
        changed: !prev || stableJson(next.home) !== stableJson(prev.home),
        content: next.home,
      },
      {
        id: 'sec-about-main',
        page: 'about',
        changed:
          !prev ||
          stableJson({ ...next.about, timeline: [], governance: [] }) !==
            stableJson({ ...prev.about, timeline: [], governance: [] }),
        content: { ...next.about, timeline: undefined, governance: undefined },
      },
      {
        id: 'sec-admissions-main',
        page: 'admissions',
        changed: !prev || stableJson(next.admissions) !== stableJson(prev.admissions),
        content: next.admissions,
      },
      {
        id: 'sec-research-main',
        page: 'research_campus',
        changed: !prev || stableJson(next.researchCampus) !== stableJson(prev.researchCampus),
        content: next.researchCampus,
      },
      {
        id: 'sec-legal-main',
        page: 'legal',
        changed: !prev || stableJson(next.legal) !== stableJson(prev.legal),
        content: next.legal,
      },
    ];

    for (const sec of sectionChecks) {
      if (sec.changed) {
        const { error } = await client.from('page_sections').upsert(
          {
            id: sec.id,
            page: sec.page,
            section_key: 'main',
            content: sec.content,
            block_order: 1,
          },
          { onConflict: 'id' }
        );
        if (error) return { ok: false, error: formatSupabaseError(error, 'Erreur lors de la sauvegarde de la section.') };
      }
    }

    // 3. Faculties
    if (!prev || stableJson(next.faculties) !== stableJson(prev.faculties)) {
      const rows = next.faculties.map((f, idx) => mapAppFacultyToDb(f, idx + 1));
      if (rows.length > 0) {
        const { error } = await client.from('faculties').upsert(rows, { onConflict: 'id' });
        if (error) return { ok: false, error: formatSupabaseError(error, 'Erreur lors de la sauvegarde des facultés.') };
      }
      if (prev) {
        const nextIds = new Set(next.faculties.map((f) => f.id));
        const removed = prev.faculties.filter((f) => !nextIds.has(f.id)).map((f) => f.id);
        if (removed.length > 0) {
          const { error } = await client.from('faculties').delete().in('id', removed);
          if (error) return { ok: false, error: formatSupabaseError(error, 'Suppression de faculté refusée.') };
        }
      }
    }

    // 4. Programs
    if (!prev || stableJson(next.programs) !== stableJson(prev.programs)) {
      const rows = next.programs.map(mapAppProgramToDb);
      if (rows.length > 0) {
        const { error } = await client.from('programs').upsert(rows, { onConflict: 'id' });
        if (error) return { ok: false, error: formatSupabaseError(error, 'Erreur lors de la sauvegarde des formations.') };
      }
      if (prev) {
        const nextIds = new Set(next.programs.map((p) => p.id));
        const removed = prev.programs.filter((p) => !nextIds.has(p.id)).map((p) => p.id);
        if (removed.length > 0) {
          const { error } = await client.from('programs').delete().in('id', removed);
          if (error) return { ok: false, error: formatSupabaseError(error, 'Suppression de formation refusée.') };
        }
      }
    }

    // 5. Governance members
    if (!prev || stableJson(next.about.governance) !== stableJson(prev.about.governance)) {
      const rows = next.about.governance.map((m, idx) => mapAppGovernanceToDb(m, idx + 1));
      if (rows.length > 0) {
        const { error } = await client.from('governance_members').upsert(rows, { onConflict: 'id' });
        if (error) return { ok: false, error: formatSupabaseError(error, 'Erreur lors de la sauvegarde de la gouvernance.') };
      }
      if (prev) {
        const nextIds = new Set(next.about.governance.map((m) => m.id));
        const removed = prev.about.governance.filter((m) => !nextIds.has(m.id)).map((m) => m.id);
        if (removed.length > 0) {
          const { error } = await client.from('governance_members').delete().in('id', removed);
          if (error) return { ok: false, error: formatSupabaseError(error, 'Suppression de membre refusée.') };
        }
      }
    }

    // 6. Timeline events
    if (!prev || stableJson(next.about.timeline) !== stableJson(prev.about.timeline)) {
      const rows = next.about.timeline.map((ev, idx) => mapAppTimelineToDb(ev, idx + 1));
      if (rows.length > 0) {
        const { error } = await client.from('timeline_events').upsert(rows, { onConflict: 'id' });
        if (error) return { ok: false, error: formatSupabaseError(error, 'Erreur lors de la sauvegarde de la frise.') };
      }
      if (prev) {
        const nextIds = new Set(next.about.timeline.map((ev) => ev.id));
        const removed = prev.about.timeline.filter((ev) => !nextIds.has(ev.id)).map((ev) => ev.id);
        if (removed.length > 0) {
          const { error } = await client.from('timeline_events').delete().in('id', removed);
          if (error) return { ok: false, error: formatSupabaseError(error, 'Suppression d’étape refusée.') };
        }
      }
    }

    // 7. Alerts
    if (!prev || stableJson(next.alerts) !== stableJson(prev.alerts)) {
      const rows = next.alerts.map(mapAppAlertToDb);
      if (rows.length > 0) {
        const { error } = await client.from('alerts').upsert(rows, { onConflict: 'id' });
        if (error) return { ok: false, error: formatSupabaseError(error, 'Erreur lors de la sauvegarde des alertes.') };
      }
      if (prev) {
        const nextIds = new Set(next.alerts.map((a) => a.id));
        const removed = prev.alerts.filter((a) => !nextIds.has(a.id)).map((a) => a.id);
        if (removed.length > 0) {
          const { error } = await client.from('alerts').delete().in('id', removed);
          if (error) return { ok: false, error: formatSupabaseError(error, 'Suppression d’alerte refusée.') };
        }
      }
    }

    // 8. Publications
    if (!prev || stableJson(next.publications) !== stableJson(prev.publications)) {
      const rows = next.publications.map(mapAppPublicationToDb);
      if (rows.length > 0) {
        const { error } = await client.from('publications').upsert(rows, { onConflict: 'id' });
        if (error) return { ok: false, error: formatSupabaseError(error, 'Erreur lors de la sauvegarde des publications.') };
      }
      if (prev) {
        const nextIds = new Set(next.publications.map((p) => p.id));
        const removed = prev.publications.filter((p) => !nextIds.has(p.id)).map((p) => p.id);
        if (removed.length > 0) {
          const { error } = await client.from('publications').delete().in('id', removed);
          if (error) return { ok: false, error: formatSupabaseError(error, 'Suppression de publication refusée.') };
        }
      }
    }

    // 9. Media metadata updates / deletes
    if (prev && stableJson(next.media) !== stableJson(prev.media)) {
      const prevMap = new Map(prev.media.map((m) => [m.id, m]));
      const nextIds = new Set(next.media.map((m) => m.id));

      for (const m of next.media) {
        const old = prevMap.get(m.id);
        if (old && (old.alt.fr !== m.alt.fr || old.alt.en !== m.alt.en)) {
          const { error } = await client
            .from('media_assets')
            .update({ alt_fr: m.alt.fr, alt_en: m.alt.en })
            .eq('id', m.id);
          if (error) return { ok: false, error: formatSupabaseError(error, 'Mise à jour du texte alternatif refusée.') };
        }
      }

      const removedMedia = prev.media.filter((m) => !nextIds.has(m.id));
      for (const rm of removedMedia) {
        if (rm.path) {
          await client.storage.from(CAMPUS_MEDIA_BUCKET).remove([rm.path]);
        }
        const { error } = await client.from('media_assets').delete().eq('id', rm.id);
        if (error) return { ok: false, error: formatSupabaseError(error, 'Suppression du média refusée.') };
      }
    }

    // 10. Messages (read status + admin-only delete)
    if (prev && stableJson(next.messages) !== stableJson(prev.messages)) {
      const prevMap = new Map(prev.messages.map((m) => [m.id, m]));
      const nextIds = new Set(next.messages.map((m) => m.id));

      for (const m of next.messages) {
        const old = prevMap.get(m.id);
        if (old && old.read !== m.read) {
          const { error } = await client
            .from('contact_messages')
            .update({ read: m.read })
            .eq('id', m.id);
          if (error) return { ok: false, error: formatSupabaseError(error, 'Impossible de marquer ce message comme lu.') };
        }
      }

      const removedMsgIds = prev.messages.filter((m) => !nextIds.has(m.id)).map((m) => m.id);
      if (removedMsgIds.length > 0) {
        const { error } = await client.from('contact_messages').delete().in('id', removedMsgIds);
        if (error) return { ok: false, error: formatSupabaseError(error, 'Suppression réservée au rôle Administrateur.') };
      }
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: formatSupabaseError(err, 'Erreur réseau lors de la synchronisation avec la base.'),
    };
  }
}

export const cmsApi = {
  /**
   * Loads the full site state from Supabase Postgres (or isolated demo dataset when unconfigured).
   */
  async loadSiteData(options?: { includeStaffTables?: boolean }): Promise<SiteData> {
    if (isSupabaseConfigured && !options?.includeStaffTables) {
      if (prefetchedPublicData) {
        const pending = prefetchedPublicData;
        prefetchedPublicData = null;
        const fastData = await pending;
        if (fastData) return fastData;
      }
      return fetchPublicSiteDataFast();
    }
    const client = await getSupabaseClientAsync();
    if (client) {
      return loadSupabaseSiteData(client, Boolean(options?.includeStaffTables));
    }
    const { demoCmsApi } = await import('./demoApi');
    return demoCmsApi.loadSiteData();
  },

  /**
   * Persists mutated entities via targeted Supabase upserts/deletes (diffed against `prev`).
   */
  async saveSiteData(data: SiteData, prev?: SiteData): Promise<{ ok: boolean; error?: string }> {
    const client = await getSupabaseClientAsync();
    if (client) {
      return syncSiteDataDiffToSupabase(client, data, prev);
    }
    if (isDemoMode) {
      const { demoCmsApi } = await import('./demoApi');
      return demoCmsApi.saveSiteData(data);
    }
    return {
      ok: false,
      error: 'Base de données Supabase non configurée (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY manquants).',
    };
  },

  /**
   * Demo-only dataset reset. Disabled in production Supabase mode.
   */
  async resetSiteData(): Promise<SiteData> {
    if (isSupabaseConfigured) {
      const client = await getSupabaseClientAsync();
      if (client) return loadSupabaseSiteData(client, true);
    }
    const { demoCmsApi } = await import('./demoApi');
    return demoCmsApi.resetSiteData();
  },

  /**
   * Submits a public contact or admissions inquiry via the hardened Edge Function `submit-message`.
   * Falls back to demo localStorage ONLY when Supabase is not configured and VITE_DEMO_MODE=true.
   */
  async submitMessage(
    current: SiteData,
    payload: ContactSubmissionPayload
  ): Promise<SiteData> {
    const client = await getSupabaseClientAsync();
    if (client) {
      const { data, error } = await client.functions.invoke('submit-message', {
        body: {
          kind: payload.source === 'admissions' ? 'admission' : 'contact',
          full_name: payload.fullName.trim(),
          email: payload.email.trim(),
          phone: payload.phone?.trim() || '',
          subject: payload.subject.trim(),
          program_interest: payload.programInterest?.trim() || '',
          message: payload.message.trim(),
          turnstileToken: payload.turnstileToken || '',
          honeypot: payload.honeypot || '',
        },
      });

      if (error) {
        const msg =
          (data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
            ? data.error
            : null) ||
          error.message ||
          'Impossible d’envoyer votre message pour le moment. Veuillez réessayer.';
        throw new Error(msg);
      }

      if (data && typeof data === 'object' && 'error' in data && typeof data.error === 'string') {
        throw new Error(data.error);
      }

      // Public visitors do not receive the full messages table back (RLS blocks anon SELECT).
      return current;
    }

    if (isDemoMode) {
      const { demoCmsApi } = await import('./demoApi');
      return demoCmsApi.submitMessage(current, payload);
    }

    throw new Error(
      'Le service d’envoi des messages n’est pas encore connecté (configuration Supabase requise).'
    );
  },

  /**
   * Validates magic bytes + size, optimizes to WebP (<=1920px), uploads to Supabase Storage
   * `campus-media`, and records metadata in `public.media_assets`.
   */
  async uploadMedia(file: File, altText?: LocalizedText): Promise<MediaItem> {
    const client = await getSupabaseClientAsync();
    if (client) {
      const validated = await validateAndOptimizeImage(file);
      const now = new Date();
      const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
      const uniqueKey = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${validated.sanitizedFilename}`;

      const { error: uploadErr } = await client.storage
        .from(CAMPUS_MEDIA_BUCKET)
        .upload(uniqueKey, validated.blob, {
          contentType: validated.mime,
          cacheControl: '31536000',
          upsert: false,
        });

      if (uploadErr) {
        throw new Error(formatSupabaseError(uploadErr, 'Téléversement refusé par le serveur de stockage.'));
      }

      const { data: publicUrlData } = client.storage
        .from(CAMPUS_MEDIA_BUCKET)
        .getPublicUrl(uniqueKey);

      const {
        data: { user },
      } = await client.auth.getUser();

      const label = validated.sanitizedFilename.replace(/\.[^.]+$/, '');
      const mediaId = `media-${crypto.randomUUID()}`;
      const { data: inserted, error: dbErr } = await client
        .from('media_assets')
        .insert({
          id: mediaId,
          path: uniqueKey,
          public_url: publicUrlData.publicUrl,
          filename: validated.sanitizedFilename,
          mime: validated.mime,
          size_bytes: validated.blob.size,
          width: validated.width,
          height: validated.height,
          alt_fr: altText?.fr || label,
          alt_en: altText?.en || label,
          uploaded_by: user?.id ?? null,
        })
        .select('*')
        .single();

      if (dbErr || !inserted) {
        // Clean up orphaned object if DB insert failed
        await client.storage.from(CAMPUS_MEDIA_BUCKET).remove([uniqueKey]);
        throw new Error(formatSupabaseError(dbErr, 'Impossible d’enregistrer le média dans la base.'));
      }

      return mapDbMediaToApp(inserted as DbMediaAssetRow);
    }

    if (isDemoMode) {
      const { demoCmsApi } = await import('./demoApi');
      return demoCmsApi.uploadMedia(file, altText);
    }

    throw new Error('Stockage Supabase non configuré.');
  },

  /**
   * Authenticates staff via Supabase Auth (`signInWithPassword`) and verifies role in `public.profiles`.
   */
  async login(email: string, password: string, captchaToken?: string): Promise<AdminUser | null> {
    const client = await getSupabaseClientAsync();
    if (client) {
      const { error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
        options: captchaToken ? { captchaToken } : undefined,
      });
      if (error) return null;
      const { data: aal } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
        return null;
      }
      const profile = await fetchProfileForSession(client);
      if (!profile) {
        await client.auth.signOut();
        return null;
      }
      return profile;
    }

    if (isDemoMode) {
      const { demoCmsApi } = await import('./demoApi');
      return demoCmsApi.login(email, password);
    }

    return null;
  },

  /**
   * Restores the active authenticated staff session from Supabase Auth (never localStorage JSON).
   */
  async getCurrentSession(): Promise<AdminUser | null> {
    const client = await getSupabaseClientAsync();
    if (client) {
      return fetchProfileForSession(client);
    }
    if (isDemoMode) {
      const { demoCmsApi } = await import('./demoApi');
      return demoCmsApi.getStoredSession();
    }
    return null;
  },

  /**
   * Synchronous session getter retained for API backward compatibility; always returns null
   * in Supabase production mode (real session restoration is async via `getCurrentSession`).
   */
  getStoredSession(): AdminUser | null {
    return null;
  },

  async logout(): Promise<void> {
    const client = await getSupabaseClientAsync();
    if (client) {
      await client.auth.signOut();
      return;
    }
    if (isDemoMode) {
      const { demoCmsApi } = await import('./demoApi');
      demoCmsApi.logout();
    }
  },
};
