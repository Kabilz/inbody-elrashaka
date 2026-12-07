import { expect, type Page, type APIRequestContext } from '@playwright/test';

/** Public pages that need no data from the URL. */
export const STATIC_ROUTES = [
  '/',
  '/new-arrivals',
  '/summer-offers',
  '/subscriptions',
  '/detox',
  '/snacks',
  '/brands',
  '/blog',
  '/about',
  '/contact',
  '/privacy',
  '/returns',
  '/tabby',
  '/testimonials',
  '/inbody',
  '/search?q=',
  '/cart',
  '/checkout',
  '/login',
  '/register',
  '/forgot-password',
];

/** Product, category and blog URLs as the site lists them in its sitemap. */
export async function sitemapPaths(request: APIRequestContext) {
  const res = await request.get('/sitemap.xml');
  expect(res.status()).toBe(200);
  const xml = await res.text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  return {
    all: paths,
    products: paths.filter((p) => p.startsWith('/product/')),
    categories: paths.filter((p) => p.startsWith('/category/')),
    posts: paths.filter((p) => p.startsWith('/blog/')),
  };
}

/** Collects uncaught page errors and console errors so a test can assert none happened. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    // Third-party noise that does not come from the store's code.
    if (/favicon|Failed to load resource: net::ERR_BLOCKED|chrome-extension/i.test(text)) return;
    errors.push(`console: ${text}`);
  });
  return errors;
}

export const cartBadge = (page: Page) => page.locator('a[aria-label="السلة"] span');

export async function clearStorage(page: Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
}

export function isMobile(page: Page) {
  return (page.viewportSize()?.width ?? 1280) < 768;
}
