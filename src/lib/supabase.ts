import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Public Supabase client configuration.
 * Only VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are exposed to the browser.
 * Never place a service_role key in client-side code or VITE_* variables.
 */
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isDemoMode =
  (import.meta.env.VITE_DEMO_MODE as string | undefined)?.trim().toLowerCase() === 'true';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}
