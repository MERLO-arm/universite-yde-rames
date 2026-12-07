import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Public Supabase client configuration.
 * Only VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are exposed to the browser.
 * Never place a service_role key in client-side code or VITE_* variables.
 */
export const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
export const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isDemoMode =
  (import.meta.env.VITE_DEMO_MODE as string | undefined)?.trim().toLowerCase() === 'true';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export interface AuthHashInfo {
  hasAuthParams: boolean;
  hasAccessToken: boolean;
  type: string | null;
  error: string | null;
  errorCode: string | null;
  errorDescription: string | null;
}

const AUTH_TYPES = new Set(['invite', 'recovery', 'signup', 'magiclink', 'email_change']);

function captureInitialAuthHashInfo(): AuthHashInfo {
  if (typeof window === 'undefined') {
    return {
      hasAuthParams: false,
      hasAccessToken: false,
      type: null,
      error: null,
      errorCode: null,
      errorDescription: null,
    };
  }

  const rawHash = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = rawHash.includes('=') ? new URLSearchParams(rawHash) : null;
  const searchParams = window.location.search ? new URLSearchParams(window.location.search) : null;

  const accessToken = hashParams?.get('access_token') || null;
  const type = hashParams?.get('type') || searchParams?.get('type') || null;
  const error = hashParams?.get('error') || searchParams?.get('error') || null;
  const errorCode = hashParams?.get('error_code') || searchParams?.get('error_code') || null;
  const errorDescription =
    hashParams?.get('error_description') || searchParams?.get('error_description') || null;
  const hasCode = Boolean(searchParams?.get('code'));
  const hasAccessToken = Boolean(accessToken);

  const hasAuthParams = Boolean(
    hasAccessToken ||
      hasCode ||
      error ||
      errorCode ||
      errorDescription ||
      (type && AUTH_TYPES.has(type))
  );

  return {
    hasAuthParams,
    hasAccessToken,
    type,
    error,
    errorCode,
    errorDescription,
  };
}

/**
 * Captured synchronously at module evaluation before `@supabase/supabase-js` parses/strips the URL hash.
 */
export const initialAuthHashInfo: AuthHashInfo = captureInitialAuthHashInfo();

let cachedClient: SupabaseClient | null = null;
let clientPromise: Promise<SupabaseClient | null> | null = null;

/**
 * Checks localStorage for an existing Supabase auth session token without loading `@supabase/supabase-js`.
 */
export function hasStoredSupabaseSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && /^sb-.*-auth-token$/.test(k)) {
        const val = window.localStorage.getItem(k);
        if (val && val !== 'null' && val !== '{}') return true;
      }
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

/**
 * Returns true only when we need to initialize the full Supabase Auth client on initial page load.
 */
export function shouldBootstrapSupabaseAuth(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    hasStoredSupabaseSession() ||
    window.location.pathname.startsWith('/admin') ||
    initialAuthHashInfo.hasAuthParams
  );
}

/**
 * Lazily imports `@supabase/supabase-js` and initializes the singleton Supabase client.
 */
export async function getSupabaseClientAsync(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null;
  if (cachedClient) return cachedClient;
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) => {
      cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return cachedClient;
    });
  }
  return clientPromise;
}

export function getSupabaseClient(): SupabaseClient | null {
  return cachedClient;
}
