import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Private or per-visitor pages: nothing useful for search results.
      disallow: ['/admin', '/account', '/cart', '/checkout', '/login', '/register', '/forgot-password', '/reset-password', '/auth', '/search'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
