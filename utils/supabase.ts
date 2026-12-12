import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Expo inlines EXPO_PUBLIC_* variables into the app bundle at build time, so they
// are NOT secrets. Only the project URL and the PUBLISHABLE key belong here;
// the database decides what that key may do (read-only grants + RLS, see database/).
// Never put the secret/service_role key or the database password in the app.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY?.trim();

function buildClient(): { client: SupabaseClient | null; error: string } {
  if (!url || !key) {
    return {
      client: null,
      error:
        'Supabase is not configured. Copy .env.example to .env, fill in ' +
        'EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY, then restart with "npx expo start -c".',
    };
  }

  try {
    const client = createClient(url, key, {
      // This app has no login: don't try to store or refresh a user session.
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    return { client, error: '' };
  } catch (err) {
    // e.g. a malformed URL in .env — show it on screen instead of crashing at import time.
    const reason = err instanceof Error ? err.message : String(err);
    return { client: null, error: `Supabase configuration is invalid: ${reason}` };
  }
}

const { client, error } = buildClient();

/** Shared Supabase client, or null when the .env configuration is missing/invalid. */
export const supabase = client;

/** Readable reason `supabase` is null (empty string when configured). Screens display it. */
export const supabaseConfigError = error;
