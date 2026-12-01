import type { MetadataRoute } from 'next';
import { createPublicClient } from '@/lib/storeCache';
import { SITE_URL } from '@/lib/site';

// Rebuilt at most hourly; product and post edits expire it through the store cache tag.
export const revalidate = 3600;

const STATIC_PAGES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/', priority: 1, changeFrequency: 'daily' },
  { path: '/new-arrivals', priority: 0.9, changeFrequency: 'daily' },
  { path: '/summer-offers', priority: 0.9, changeFrequency: 'daily' },
  { path: '/detox', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/snacks', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/subscriptions', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/inbody', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/blog', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/brands', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/testimonials', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.5, changeFrequency: 'yearly' },
  { path: '/contact', priority: 0.5, changeFrequency: 'yearly' },
  { path: '/returns', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/tabby', priority: 0.3, changeFrequency: 'yearly' },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient();
  const now = new Date();
  const [products, categories, posts] = await Promise.all([
    supabase.from('products').select('id, updated_at').eq('is_active', true),
    supabase.from('categories').select('slug, updated_at').eq('is_active', true),
    supabase.from('blog_posts').select('slug, updated_at').in('status', ['published', 'scheduled']).lte('published_at', now.toISOString()),
  ]);

  return [
    ...STATIC_PAGES.map((p) => ({ url: `${SITE_URL}${p.path}`, lastModified: now, changeFrequency: p.changeFrequency, priority: p.priority })),
    ...(categories.data ?? []).map((c) => ({ url: `${SITE_URL}/category/${encodeURIComponent(c.slug)}`, lastModified: new Date(c.updated_at), changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...(products.data ?? []).map((p) => ({ url: `${SITE_URL}/product/${p.id}`, lastModified: new Date(p.updated_at), changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...(posts.data ?? []).map((p) => ({ url: `${SITE_URL}/blog/${encodeURIComponent(p.slug)}`, lastModified: new Date(p.updated_at), changeFrequency: 'monthly' as const, priority: 0.6 })),
  ];
}
