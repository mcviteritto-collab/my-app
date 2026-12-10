import 'expo-sqlite/localStorage/install';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

/**
 * Accounts and friends live in Supabase. Run `eas integrations:supabase:connect` once to create the
 * project, install @supabase/supabase-js and write these two variables, then run
 * supabase/migrations/20261210000000_friends.sql in the project's SQL Editor.
 *
 * Without the variables (local testing before setup) the app keeps the old on-phone accounts and
 * the Friends tab says it's coming soon. See CLOUD below.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** True when the app is connected to Supabase: accounts on the server, Friends turned on. */
export const CLOUD = !!url && !!key;

export const supabase = createClient(url ?? 'http://localhost', key ?? 'missing-key', {
  auth: {
    storage: localStorage,
    autoRefreshToken: CLOUD,
    persistSession: CLOUD,
    detectSessionInUrl: false,
  },
});

// Refresh the login only while the app is open, as Supabase recommends on phones.
if (CLOUD) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
