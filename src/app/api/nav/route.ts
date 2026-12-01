import { getAllCategories } from '@/services/db';
import { categoryHref, type NavCategory } from '@/lib/categoryLinks';

// Cached like the store pages: refreshed every 10 minutes, and immediately
// when a category is saved in the admin (store cache tag).
export const revalidate = 600;

export async function GET() {
  const categories = await getAllCategories();
  const nav: NavCategory[] = categories.map((c: { name: string; slug: string }) => ({
    name: c.name,
    slug: c.slug,
    href: categoryHref(c.slug),
  }));
  return Response.json(nav);
}
