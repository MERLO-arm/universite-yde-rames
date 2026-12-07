import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  getSupabaseClientAsync,
  initialAuthHashInfo,
  isDemoMode,
  isSupabaseConfigured,
  shouldBootstrapSupabaseAuth,
} from '../lib/supabase';
import { cmsApi } from '../services/api';
import { createEmptySiteData } from '../services/mappers';
import type {
  AdminUser,
  ContactSubmissionPayload,
  Language,
  LocalizedText,
  MediaItem,
  SiteData,
} from '../types/cms';

interface SiteContextValue {
  data: SiteData;
  isLoaded: boolean;
  loadError: string | null;
  authChecking: boolean;
  lang: Language;
  setLang: (lang: Language) => void;
  t: (text?: LocalizedText | string) => string;
  updateData: (updater: (prev: SiteData) => SiteData) => Promise<{ ok: boolean; error?: string }>;
  uploadMediaFile: (file: File, alt?: LocalizedText) => Promise<MediaItem>;
  resetDemoData: () => Promise<void>;
  submitPublicMessage: (payload: ContactSubmissionPayload) => Promise<void>;
  authUser: AdminUser | null;
  needsPasswordSetup: boolean;
  authCallbackError: string | null;
  clearAuthCallbackError: () => void;
  completePasswordSetup: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string, captchaToken?: string) => Promise<AdminUser | null>;
  refreshSession: () => Promise<AdminUser | null>;
  logout: () => Promise<void>;
  storageWarning: string | null;
  clearStorageWarning: () => void;
  isSupabaseMode: boolean;
  isDemoEnv: boolean;
}

const SiteContext = createContext<SiteContextValue | null>(null);

const LANG_STORAGE_KEY = 'uly_lang_v1';
const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SiteData>(() => createEmptySiteData());
  const dataRef = useRef<SiteData>(data);
  dataRef.current = data;

  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AdminUser | null>(null);
  const [needsPasswordSetup, setNeedsPasswordSetup] = useState<boolean>(
    () =>
      !initialAuthHashInfo.error &&
      !initialAuthHashInfo.errorCode &&
      (initialAuthHashInfo.type === 'invite' || initialAuthHashInfo.type === 'recovery')
  );
  const [authCallbackError, setAuthCallbackError] = useState<string | null>(() => {
    if (!initialAuthHashInfo.error && !initialAuthHashInfo.errorCode) return null;
    if (initialAuthHashInfo.errorCode === 'otp_expired') {
      return 'Le lien d’invitation ou de réinitialisation a expiré ou a déjà été utilisé. Demandez un nouveau lien d’invitation.';
    }
    return 'Le lien d’authentification est invalide ou a expiré. Veuillez réessayer ou demander une nouvelle invitation.';
  });
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'fr';
    } catch {
      return 'fr';
    }
  });

  const refreshData = useCallback(async (includeStaffTables: boolean) => {
    try {
      setLoadError(null);
      const loaded = await cmsApi.loadSiteData({ includeStaffTables });
      setData(loaded);
      dataRef.current = loaded;
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Impossible de charger les données institutionnelles.'
      );
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Bootstrap public content immediately and initialize auth SDK only when needed
  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      try {
        if (isSupabaseConfigured && !shouldBootstrapSupabaseAuth()) {
          await refreshData(false);
          return;
        }
        const sessionUser = await cmsApi.getCurrentSession();
        if (!active) return;
        setAuthUser(sessionUser);
        await refreshData(Boolean(sessionUser));
      } finally {
        if (active) setAuthChecking(false);
      }
    };

    void bootstrap();

    return () => {
      active = false;
    };
  }, [refreshData]);

  // Attach Supabase Auth state listener only when an auth session/admin route is active
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    if (!authUser && !shouldBootstrapSupabaseAuth()) return;

    let active = true;
    let unsubscribe: (() => void) | undefined;

    void getSupabaseClientAsync().then((client) => {
      if (!active || !client) return;
      const {
        data: { subscription },
      } = client.auth.onAuthStateChange((event, session) => {
        if (!active) return;
        if (event === 'PASSWORD_RECOVERY') {
          setNeedsPasswordSetup(true);
        }
        if (!session) {
          setAuthUser(null);
          return;
        }
        void cmsApi.getCurrentSession().then((profile) => {
          if (!active) return;
          setAuthUser(profile);
          if (profile) {
            void refreshData(true);
          }
        });
      });
      unsubscribe = () => subscription.unsubscribe();
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [authUser, refreshData]);

  const logout = useCallback(async () => {
    await cmsApi.logout();
    setAuthUser(null);
    setNeedsPasswordSetup(false);
    // Drop staff-only messages & media from client memory on sign-out in Supabase mode
    if (isSupabaseConfigured) {
      setData((prev) => ({ ...prev, messages: [], media: [] }));
    }
  }, []);

  // 30-minute inactivity auto-logout for authenticated staff
  useEffect(() => {
    if (!authUser) return;
    let timerId = window.setTimeout(() => {
      void logout();
    }, INACTIVITY_TIMEOUT_MS);

    const resetTimer = () => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        void logout();
      }, INACTIVITY_TIMEOUT_MS);
    };

    const events: Array<keyof WindowEventMap> = ['mousemove', 'keydown', 'click', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));

    return () => {
      window.clearTimeout(timerId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [authUser, logout]);

  // Synchronize Admin-edited color palette into live CSS variables (skip defaults to avoid root style recalc)
  useEffect(() => {
    const root = document.documentElement;
    const { colors } = data.settings;
    const entries: Array<[string, string, string]> = [
      ['--color-primary', colors.primary, '#0B1D3A'],
      ['--color-primary-light', colors.primaryLight, '#17335E'],
      ['--color-accent', colors.accent, '#B8924A'],
      ['--color-accent-dark', colors.accentDark, '#8D6B2A'],
      ['--color-surface', colors.surface, '#F8F6F1'],
    ];
    for (const [prop, val, defVal] of entries) {
      if (val && val.toUpperCase() !== defVal.toUpperCase()) {
        root.style.setProperty(prop, val);
      } else if (root.style.getPropertyValue(prop)) {
        root.style.removeProperty(prop);
      }
    }
  }, [data.settings]);

  // Synchronize HTML lang attribute
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage failure
    }
  }, []);

  const t = useCallback(
    (text?: LocalizedText | string): string => {
      if (!text) return '';
      if (typeof text === 'string') return text;
      return text[lang] || text.fr || text.en || '';
    },
    [lang]
  );

  const updateData = useCallback(async (updater: (prev: SiteData) => SiteData) => {
    const prevSnapshot = dataRef.current;
    const nextSnapshot = updater(prevSnapshot);
    setData(nextSnapshot);
    dataRef.current = nextSnapshot;

    const res = await cmsApi.saveSiteData(nextSnapshot, prevSnapshot);
    if (!res.ok && res.error) {
      // Roll back optimistic state when database RLS / constraint rejects the write
      setData(prevSnapshot);
      dataRef.current = prevSnapshot;
      setStorageWarning(res.error);
    } else {
      setStorageWarning(null);
    }
    return res;
  }, []);

  const uploadMediaFile = useCallback(async (file: File, alt?: LocalizedText): Promise<MediaItem> => {
    const item = await cmsApi.uploadMedia(file, alt);
    setData((prev) => {
      const next = { ...prev, media: [item, ...prev.media] };
      dataRef.current = next;
      return next;
    });
    if (isDemoMode && !isSupabaseConfigured) {
      await cmsApi.saveSiteData(dataRef.current);
    }
    setStorageWarning(null);
    return item;
  }, []);

  const resetDemoData = useCallback(async () => {
    const fresh = await cmsApi.resetSiteData();
    setData(fresh);
    dataRef.current = fresh;
    setStorageWarning(null);
  }, []);

  const submitPublicMessage = useCallback(async (payload: ContactSubmissionPayload) => {
    const updated = await cmsApi.submitMessage(dataRef.current, payload);
    setData(updated);
    dataRef.current = updated;
  }, []);

  const login = useCallback(
    async (email: string, password: string, captchaToken?: string) => {
      const user = await cmsApi.login(email, password, captchaToken);
      if (user) {
        setAuthUser(user);
        await refreshData(true);
      }
      return user;
    },
    [refreshData]
  );

  const refreshSession = useCallback(async () => {
    const user = await cmsApi.getCurrentSession();
    if (user) {
      setAuthUser(user);
      await refreshData(true);
    }
    return user;
  }, [refreshData]);

  const completePasswordSetup = useCallback(
    async (newPassword: string): Promise<{ ok: boolean; error?: string }> => {
      const client = await getSupabaseClientAsync();
      if (!client) {
        return { ok: false, error: 'Service d’authentification Supabase indisponible.' };
      }
      const { error } = await client.auth.updateUser({ password: newPassword });
      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('password') && (msg.includes('character') || msg.includes('weak') || msg.includes('short'))) {
          return {
            ok: false,
            error:
              'Le mot de passe doit contenir au moins 12 caractères avec majuscule, minuscule, chiffre et symbole.',
          };
        }
        return { ok: false, error: error.message || 'Impossible de définir le mot de passe.' };
      }
      setNeedsPasswordSetup(false);
      if (typeof window !== 'undefined' && (window.location.hash || window.location.search)) {
        window.history.replaceState(null, '', window.location.pathname || '/admin');
      }
      await refreshSession();
      return { ok: true };
    },
    [refreshSession]
  );

  return (
    <SiteContext.Provider
      value={{
        data,
        isLoaded,
        loadError,
        authChecking,
        lang,
        setLang,
        t,
        updateData,
        uploadMediaFile,
        resetDemoData,
        submitPublicMessage,
        authUser,
        needsPasswordSetup,
        authCallbackError,
        clearAuthCallbackError: () => setAuthCallbackError(null),
        completePasswordSetup,
        login,
        refreshSession,
        logout,
        storageWarning,
        clearStorageWarning: () => setStorageWarning(null),
        isSupabaseMode: isSupabaseConfigured,
        isDemoEnv: isDemoMode,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
