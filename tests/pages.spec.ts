import { test, expect } from '@playwright/test';
import { STATIC_ROUTES, sitemapPaths, watchErrors } from './helpers';

const NO_STORE_CHROME = ['/login', '/register', '/forgot-password', '/inbody'];

/** Every public page loads, has the store chrome, and throws no errors. */
test.describe('every page loads', () => {
  for (const path of STATIC_ROUTES) {
    test(`page ${path}`, async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto(path);
      expect(res?.status(), `${path} status`).toBeLessThan(400);
      // Login/register pages and the InBody landing page use their own layout.
      if (!NO_STORE_CHROME.includes(path)) {
        await expect(page.locator('header').first()).toBeVisible();
        await expect(page.locator('footer').first()).toBeAttached();
      }
      await expect(page).toHaveTitle(/.+/);
      await page.waitForLoadState('networkidle');
      expect(errors, `errors on ${path}`).toEqual([]);
    });
  }

  test('every sitemap URL loads with a title and one h1', async ({ page, request }) => {
    // Visits every product, category and post one after another.
    test.setTimeout(15 * 60_000);
    const { all } = await sitemapPaths(request);
    expect(all.length).toBeGreaterThan(10);
    const problems: string[] = [];
    for (const path of all) {
      const errors = watchErrors(page);
      const res = await page.goto(path);
      const status = res?.status() ?? 0;
      if (status >= 400) { problems.push(`${path}: HTTP ${status}`); continue; }
      const h1 = await page.locator('h1:visible').count();
      if (h1 !== 1) problems.push(`${path}: ${h1} <h1> elements`);
      const title = await page.title();
      if (!title.trim()) problems.push(`${path}: empty <title>`);
      if (errors.length) problems.push(`${path}: ${errors.join(' | ')}`);
      page.removeAllListeners('console');
      page.removeAllListeners('pageerror');
    }
    expect(problems).toEqual([]);
  });

  test('unknown URL shows the 404 page', async ({ page }) => {
    const res = await page.goto('/this-page-does-not-exist-xyz');
    expect(res?.status()).toBe(404);
    await expect(page.locator('body')).toContainText(/404|غير موجودة|لم نجد/);
  });

  test('unknown product shows 404', async ({ page }) => {
    const res = await page.goto('/product/00000000-0000-0000-0000-000000000000');
    expect(res?.status()).toBe(404);
  });

  test('robots.txt blocks private pages and points at the sitemap', async ({ request, baseURL }) => {
    const txt = await (await request.get('/robots.txt')).text();
    for (const p of ['/admin', '/account', '/checkout']) expect(txt).toContain(`Disallow: ${p}`);
    expect(txt).toMatch(/Sitemap: \S+\/sitemap\.xml/);
    // On a deployed site the sitemap must point at that site, not localhost.
    if (baseURL && !baseURL.includes('localhost')) expect(txt).not.toContain('localhost');
  });

  test('nav API lists categories with links', async ({ request }) => {
    const res = await request.get('/api/nav');
    expect(res.status()).toBe(200);
    const nav = (await res.json()) as { name: string; href: string }[];
    expect(nav.length).toBeGreaterThan(0);
    for (const c of nav) {
      expect(c.name).toBeTruthy();
      expect(c.href).toMatch(/^\//);
    }
  });
});

test.describe('links and images', () => {
  test('no broken internal links on the home page, header and footer', async ({ page, request }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href') ?? ''));
    const internal = [...new Set(hrefs.filter((h) => h.startsWith('/') && !h.startsWith('//')))];
    expect(internal.length).toBeGreaterThan(10);
    const broken: string[] = [];
    for (const href of internal) {
      const res = await request.get(href, { maxRedirects: 5 });
      if (res.status() >= 400) broken.push(`${href} → ${res.status()}`);
    }
    expect(broken).toEqual([]);
  });

  test('no dead "#" links a visitor can click on the home page', async ({ page }) => {
    await page.goto('/');
    const dead = await page.$$eval('a[href="#"], a[href=""]', (as) =>
      as.filter((a) => (a as HTMLElement).offsetParent !== null).map((a) => a.getAttribute('aria-label') || a.textContent?.trim() || a.outerHTML.slice(0, 80)),
    );
    expect(dead).toEqual([]);
  });

  test('all home page images load', async ({ page }) => {
    await page.goto('/');
    // Scroll through so lazy images load.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
    });
    await page.waitForLoadState('networkidle');
    const broken = await page.$$eval('img', (imgs) =>
      imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map((i) => i.getAttribute('src')),
    );
    expect(broken).toEqual([]);
  });

  test('every image on product pages has alt text', async ({ page, request }) => {
    const { products } = await sitemapPaths(request);
    await page.goto(products[0]);
    const missing = await page.$$eval('img', (imgs) => imgs.filter((i) => !i.hasAttribute('alt')).map((i) => i.getAttribute('src')));
    expect(missing).toEqual([]);
  });

  test('no horizontal scrolling on key pages', async ({ page, request }) => {
    const { products } = await sitemapPaths(request);
    const overflow: string[] = [];
    for (const path of ['/', '/snacks', products[0], '/cart', '/login', '/blog', '/contact']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (extra > 1) overflow.push(`${path}: ${extra}px wider than the screen`);
    }
    expect(overflow).toEqual([]);
  });
});
