import { createPublicClient } from '@/lib/storeCache';

// Cached like /api/nav: refreshed every minute, and immediately on an admin save (store tag).
export const revalidate = 60;

const LIMIT = 5;

/**
 * Products suggested in the mobile search screen before anything is typed.
 * The store keeps no search history, so these are the products the admin
 * marked as featured, topped up with the newest ones.
 */
export async function GET() {
  const supabase = createPublicClient();
  const base = () => supabase.from('products').select('id, name').eq('is_active', true);

  const { data: featured } = await base().eq('featured', true).order('updated_at', { ascending: false }).limit(LIMIT);
  const list = featured ?? [];

  if (list.length < LIMIT) {
    const { data: newest } = await base().order('created_at', { ascending: false }).limit(LIMIT * 2);
    for (const p of newest ?? []) {
      if (list.length >= LIMIT) break;
      if (!list.some((f) => f.id === p.id)) list.push(p);
    }
  }

  return Response.json(list);
}
