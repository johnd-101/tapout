'use client';
import { createClient } from '@supabase/supabase-js';

export const ADMIN_EMAIL = 'johndmtn@gmail.com';
export const SUPABASE_PROJECT_URL = 'https://wvjwfaogmjgpoykwylpn.supabase.co';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || SUPABASE_PROJECT_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const isBrowser = typeof window !== 'undefined';
const hasRealKey = Boolean(supabaseAnonKey && supabaseAnonKey.length > 20 && !supabaseAnonKey.includes('PASTE') && !supabaseAnonKey.includes('placeholder'));

// FIX for GoTrueClient storage/fetch errors
export const supabase = createClient(
  supabaseUrl,
  hasRealKey ? supabaseAnonKey : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder-key',
  {
    auth: {
      persistSession: hasRealKey,
      autoRefreshToken: hasRealKey,
      detectSessionInUrl: hasRealKey,
      storage: isBrowser ? window.localStorage : undefined,
    },
    global: {
      fetch: isBrowser ? window.fetch.bind(window) : globalThis.fetch,
    },
    realtime: { params: { eventsPerSecond: 10 } }
  }
);

export const supabaseAdmin = () => {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey || serviceKey.includes('PASTE')) throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY');
  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
    global: { fetch: globalThis.fetch }
  });
};

export const isAdmin = (email?: string | null) => email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
export const isSupabaseConfigured = () => hasRealKey;
export const getSupabaseUrl = () => supabaseUrl;
