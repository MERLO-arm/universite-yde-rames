import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_SITE_DATA } from '../data/content';
import { cmsApi } from '../services/api';
import type { AdminUser, ContactMessage, Language, LocalizedText, SiteData } from '../types/cms';

interface SiteContextValue {
  data: SiteData;
  isLoaded: boolean;
  lang: Language;
  setLang: (lang: Language) => void;
  t: (text?: LocalizedText | string) => string;
  updateData: (updater: (prev: SiteData) => SiteData) => Promise<{ ok: boolean; error?: string }>;
  resetDemoData: () => Promise<void>;
  submitPublicMessage: (payload: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>) => Promise<void>;
  authUser: AdminUser | null;
  login: (email: string, password: string) => Promise<AdminUser | null>;
  logout: () => void;
  storageWarning: string | null;
  clearStorageWarning: () => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

const LANG_STORAGE_KEY = 'uly_lang_v1';

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SiteData>(INITIAL_SITE_DATA);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AdminUser | null>(() => cmsApi.getStoredSession());
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'fr';
    } catch {
      return 'fr';
    }
  });

  useEffect(() => {
    let active = true;
    cmsApi.loadSiteData().then((loaded) => {
      if (active) {
        setData(loaded);
        setIsLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Synchronize Admin-edited color palette into live CSS variables
  useEffect(() => {
    const root = document.documentElement;
    const { colors } = data.settings;
    root.style.setProperty('--color-primary', colors.primary);
    root.style.setProperty('--color-primary-light', colors.primaryLight);
    root.style.setProperty('--color-accent', colors.accent);
    root.style.setProperty('--color-accent-dark', colors.accentDark);
    root.style.setProperty('--color-surface', colors.surface);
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

  const updateData = useCallback(
    async (updater: (prev: SiteData) => SiteData) => {
      let nextSnapshot: SiteData = data;
      setData((prev) => {
        nextSnapshot = updater(prev);
        return nextSnapshot;
      });
      const res = await cmsApi.saveSiteData(nextSnapshot);
      if (!res.ok && res.error) {
        setStorageWarning(res.error);
      } else {
        setStorageWarning(null);
      }
      return res;
    },
    [data]
  );

  const resetDemoData = useCallback(async () => {
    const fresh = await cmsApi.resetSiteData();
    setData(fresh);
    setStorageWarning(null);
  }, []);

  const submitPublicMessage = useCallback(
    async (payload: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>) => {
      const updated = await cmsApi.submitMessage(data, payload);
      setData(updated);
    },
    [data]
  );

  const login = useCallback(async (email: string, password: string) => {
    const user = await cmsApi.login(email, password);
    if (user) setAuthUser(user);
    return user;
  }, []);

  const logout = useCallback(() => {
    cmsApi.logout();
    setAuthUser(null);
  }, []);

  return (
    <SiteContext.Provider
      value={{
        data,
        isLoaded,
        lang,
        setLang,
        t,
        updateData,
        resetDemoData,
        submitPublicMessage,
        authUser,
        login,
        logout,
        storageWarning,
        clearStorageWarning: () => setStorageWarning(null),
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
