// Server-only module: imported by route handlers and server actions, never by client components.
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

/** Supabase with the service role key: skips the row rules, so callers check who is asking. */
export function adminDb() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
