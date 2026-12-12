import { createClient } from '@supabase/supabase-js';

// Web version: the browser's own localStorage keeps the login. See supabase.ts.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const CLOUD = !!url && !!key;

export const supabase = createClient(url ?? 'http://localhost', key ?? 'missing-key', {
  auth: {
    // Missing during server rendering; Supabase falls back to memory there.
    storage: typeof window === 'undefined' ? undefined : window.localStorage,
    autoRefreshToken: CLOUD && typeof window !== 'undefined',
    persistSession: CLOUD,
    detectSessionInUrl: false,
  },
});
