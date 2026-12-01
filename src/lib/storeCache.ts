import { createClient as createSupabaseClient } from '@supabase/supabase-js';

/** Every cached storefront read carries this tag; admin saves expire it. */
export const STORE_TAG = 'store';

/** Seconds a cached store page/query may be served before a background refresh. */
export const STORE_REVALIDATE = 600;

/**
 * Supabase client for public storefront data. It never reads cookies, so the
 * pages that use it can be cached and served instantly. Its requests go
 * through Next's data cache, tagged STORE_TAG for on-demand invalidation.
 */
export function createPublicClient() {
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, next: { revalidate: STORE_REVALIDATE, tags: [STORE_TAG] } } as RequestInit),
    },
  });
}
