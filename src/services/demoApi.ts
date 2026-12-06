import type {
  AdminUser,
  ContactMessage,
  ContactSubmissionPayload,
  MediaItem,
  SiteData,
} from '../types/cms';
import { validateAndOptimizeImage } from '../utils/fileUpload';

/**
 * Isolated localStorage demonstration backend.
 * Loaded dynamically ONLY when VITE_DEMO_MODE === 'true' (or as read-only preview data
 * when VITE_SUPABASE_URL is not configured).
 * Never statically imported in the main production chunk.
 */
const STORAGE_KEY = 'uly_cms_data_v1';
const DEMO_SESSION_KEY = 'uly_cms_demo_session_v1';

const DEMO_PROFILES: Record<string, AdminUser> = {
  'admin@uly-yaounde.cm': {
    id: 'demo-admin-1',
    email: 'admin@uly-yaounde.cm',
    name: 'Dr. Hélène Abessolo',
    role: 'admin',
    title: 'Administratrice Générale (Mode démo)',
  },
  'editeur@uly-yaounde.cm': {
    id: 'demo-editor-1',
    email: 'editeur@uly-yaounde.cm',
    name: 'Marc-Antoine Balla',
    role: 'editor',
    title: 'Éditeur Communication (Mode démo)',
  },
};

function safeClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

async function loadInitialDataset(): Promise<SiteData> {
  const { INITIAL_SITE_DATA } = await import('../data/content');
  const cloned = safeClone(INITIAL_SITE_DATA);
  cloned.settings.isDemo = true;
  return cloned;
}

export const demoCmsApi = {
  async loadSiteData(): Promise<SiteData> {
    const initial = await loadInitialDataset();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw) as Partial<SiteData>;
      return {
        ...initial,
        ...parsed,
        settings: {
          ...initial.settings,
          ...(parsed.settings || {}),
          colors: { ...initial.settings.colors, ...(parsed.settings?.colors || {}) },
          contact: { ...initial.settings.contact, ...(parsed.settings?.contact || {}) },
          social: { ...initial.settings.social, ...(parsed.settings?.social || {}) },
        },
      };
    } catch {
      return initial;
    }
  },

  async saveSiteData(data: SiteData): Promise<{ ok: boolean; error?: string }> {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Espace localStorage saturé en mode démonstration.',
      };
    }
  },

  async resetSiteData(): Promise<SiteData> {
    const fresh = await loadInitialDataset();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore storage errors
    }
    return fresh;
  },

  async submitMessage(
    current: SiteData,
    payload: ContactSubmissionPayload
  ): Promise<SiteData> {
    if (payload.honeypot && payload.honeypot.trim().length > 0) {
      throw new Error('Requête bloquée par le contrôle anti-spam.');
    }
    const newMsg: ContactMessage = {
      id: `msg-${Date.now()}`,
      source: payload.source,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      phone: payload.phone?.trim() || undefined,
      subject: payload.subject.trim(),
      programInterest: payload.programInterest?.trim() || undefined,
      message: payload.message.trim(),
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

  async uploadMedia(file: File, altText?: { fr: string; en: string }): Promise<MediaItem> {
    const validated = await validateAndOptimizeImage(file);
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Impossible de lire l’image.'));
      reader.readAsDataURL(validated.blob);
    });
    const label = validated.sanitizedFilename.replace(/\.[^.]+$/, '');
    return {
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      url: dataUrl,
      filename: validated.sanitizedFilename,
      alt: altText || { fr: label, en: label },
      uploadedAt: new Date().toISOString().slice(0, 10),
      dimensions: `${validated.width}×${validated.height}`,
      mime: validated.mime,
      sizeBytes: validated.blob.size,
      width: validated.width,
      height: validated.height,
    };
  },

  async login(email: string, password: string): Promise<AdminUser | null> {
    const normalized = email.trim().toLowerCase();
    const profile = DEMO_PROFILES[normalized];
    if (!profile || password.trim().length < 8) {
      return null;
    }
    try {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(profile));
    } catch {
      // ignore sessionStorage failure
    }
    return profile;
  },

  getStoredSession(): AdminUser | null {
    try {
      const raw = window.sessionStorage.getItem(DEMO_SESSION_KEY);
      return raw ? (JSON.parse(raw) as AdminUser) : null;
    } catch {
      return null;
    }
  },

  logout(): void {
    try {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // ignore
    }
  },
};
