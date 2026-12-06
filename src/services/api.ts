import { INITIAL_SITE_DATA } from '../data/content';
import type { AdminUser, ContactMessage, SiteData } from '../types/cms';

/**
 * Storage keys used in demo mode (localStorage).
 * Phase 2 migration: replace implementations inside `cmsApi` with Supabase client calls
 * (`supabase.from('site_settings')`, `supabase.from('publications')`, `supabase.storage`, etc.)
 * while keeping the exact same async TypeScript signatures across all components.
 */
const STORAGE_KEY = 'uly_cms_data_v1';
const AUTH_STORAGE_KEY = 'uly_cms_auth_v1';

export const DEMO_ACCOUNTS: Array<AdminUser & { password: string }> = [
  {
    id: 'user-admin-1',
    email: 'admin@uly-yaounde.cm',
    password: 'admin2026',
    name: 'Dr. Hélène Abessolo',
    role: 'admin',
    title: 'Administratrice Générale (Accès complet)',
  },
  {
    id: 'user-editor-1',
    email: 'editeur@uly-yaounde.cm',
    password: 'editeur2026',
    name: 'Marc-Antoine Balla',
    role: 'editor',
    title: 'Éditeur Communication (Contenus & Publications)',
  },
];

function safeClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export const cmsApi = {
  /**
   * Loads the full site state from localStorage, falling back to INITIAL_SITE_DATA.
   * Phase 2 (Supabase): parallel fetch from normalized tables + merge into SiteData.
   */
  async loadSiteData(): Promise<SiteData> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = safeClone(INITIAL_SITE_DATA);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw) as Partial<SiteData>;
      // Shallow structural merge ensures newly added fields stay populated safely
      return {
        ...safeClone(INITIAL_SITE_DATA),
        ...parsed,
        settings: {
          ...safeClone(INITIAL_SITE_DATA.settings),
          ...(parsed.settings || {}),
          colors: {
            ...safeClone(INITIAL_SITE_DATA.settings.colors),
            ...(parsed.settings?.colors || {}),
          },
          contact: {
            ...safeClone(INITIAL_SITE_DATA.settings.contact),
            ...(parsed.settings?.contact || {}),
          },
          social: {
            ...safeClone(INITIAL_SITE_DATA.settings.social),
            ...(parsed.settings?.social || {}),
          },
        },
      };
    } catch {
      return safeClone(INITIAL_SITE_DATA);
    }
  },

  /**
   * Persists the updated site state.
   * Phase 2 (Supabase): upsert modified entity rows in their corresponding tables.
   */
  async saveSiteData(data: SiteData): Promise<{ ok: boolean; error?: string }> {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? 'Espace localStorage saturé. Supprimez des images volumineuses de la médiathèque.'
            : 'Erreur lors de la sauvegarde locale.',
      };
    }
  },

  /**
   * Resets localStorage to the original demonstration dataset.
   */
  async resetSiteData(): Promise<SiteData> {
    const fresh = safeClone(INITIAL_SITE_DATA);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  },

  /**
   * Records a contact or admissions inquiry from public forms.
   * Phase 2 (Supabase): insert into `contact_messages` table + trigger email notification Edge Function.
   */
  async submitMessage(
    current: SiteData,
    payload: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>
  ): Promise<SiteData> {
    const newMsg: ContactMessage = {
      ...payload,
      id: `msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    const updated: SiteData = {
      ...current,
      messages: [newMsg, ...current.messages],
    };
    await this.saveSiteData(updated);
    return updated;
  },

  /**
   * Demo authentication service.
   * Phase 2 (Supabase): `supabase.auth.signInWithPassword({ email, password })`
   * + role lookup in `profiles` table with RLS policies.
   */
  async login(email: string, password: string): Promise<AdminUser | null> {
    const normalized = email.trim().toLowerCase();
    const match = DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === normalized && acc.password === password
    );
    if (!match) return null;
    const { password: _removed, ...user } = match;
    void _removed;
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    return user;
  },

  getStoredSession(): AdminUser | null {
    try {
      const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AdminUser) : null;
    } catch {
      return null;
    }
  },

  logout(): void {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  },
};
