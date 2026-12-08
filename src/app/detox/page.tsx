import { redirect } from 'next/navigation';

// The detox / fluid-drain products are hidden until the store holds an SFDA licence
// (see supabase/migrations/00009_hide_sfda_regulated_products.sql). Old links and
// search results land on the snacks page instead of an empty list.
// To bring the page back, restore it from git history.
export default function DetoxPage() {
  redirect('/snacks');
}
