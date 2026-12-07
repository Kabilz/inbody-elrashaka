import { test, expect } from '@playwright/test';

/**
 * Form validation only. Nothing here creates an account, sends an email or
 * places an order: requests that would write are blocked.
 */
test.beforeEach(async ({ page }) => {
  await page.route('**/auth/v1/signup**', (r) => r.abort());
  await page.route('**/auth/v1/recover**', (r) => r.abort());
  await page.route('**/rest/v1/rpc/place_order**', (r) => r.abort());
});

const submit = (page: import('@playwright/test').Page) => page.locator('form button[type="submit"]');

test('login: empty fields are rejected', async ({ page }) => {
  await page.goto('/login');
  await submit(page).click();
  await expect(page.getByText('يرجى إدخال البريد الإلكتروني')).toBeVisible();
  await page.locator('input[type="email"]').fill('someone@example.com');
  await submit(page).click();
  await expect(page.getByText('يرجى إدخال كلمة المرور')).toBeVisible();
});

test('login: wrong password shows a clear message', async ({ page }) => {
  await page.goto('/login');
  await page.locator('input[type="email"]').fill('no-such-user-e2e@example.com');
  await page.locator('input[type="password"]').fill('wrong-password-123');
  await submit(page).click();
  await expect(page.getByText(/غير صحيحة|تجاوز الحد/)).toBeVisible();
});

test('login: show-password toggle and links', async ({ page }) => {
  await page.goto('/login');
  const pw = page.locator('input[type="password"]').first();
  await pw.fill('abc');
  const toggle = page.locator('form button[type="button"]').first();
  if (await toggle.count()) {
    await toggle.click();
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
  }
  await page.getByRole('link', { name: /نسيت/ }).click();
  await expect(page).toHaveURL(/\/forgot-password$/);
  await page.getByRole('link', { name: 'تسجيل الدخول' }).last().click();
  await expect(page).toHaveURL(/\/login/);
  await page.getByRole('link', { name: 'إنشاء حساب جديد' }).click();
  await expect(page).toHaveURL(/\/register$/);
});

test('forgot password: empty and invalid email are rejected', async ({ page }) => {
  await page.goto('/forgot-password');
  await submit(page).click();
  await expect(page.getByText('يرجى إدخال البريد الإلكتروني')).toBeVisible();
  await page.locator('input[type="email"]').fill('not-an-email');
  await submit(page).click();
  await expect(page.getByText('يرجى إدخال بريد إلكتروني صالح')).toBeVisible();
});

test('register: required fields are checked in order', async ({ page }) => {
  await page.goto('/register');
  await submit(page).click();
  await expect(page.getByText('يرجى إدخال الاسم الأول')).toBeVisible();
  const text = page.locator('form input[type="text"]');
  await text.nth(0).fill('تجربة');
  await submit(page).click();
  await expect(page.getByText('يرجى إدخال الاسم الأخير')).toBeVisible();
  await text.nth(1).fill('آلية');
  await submit(page).click();
  await expect(page.getByText('يرجى إدخال البريد الإلكتروني')).toBeVisible();
  await page.locator('form input[type="email"]').fill('bad');
  await submit(page).click();
  await expect(page.getByText('يرجى إدخال بريد إلكتروني صالح')).toBeVisible();
});

test('reset password page without a link explains what to do', async ({ page }) => {
  const res = await page.goto('/reset-password');
  expect(res?.status()).toBeLessThan(400);
  await expect(page.locator('main, body')).toContainText(/رابط|كلمة المرور/);
});

test('contact page shows working phone and WhatsApp links', async ({ page }) => {
  await page.goto('/contact');
  const hrefs = await page.$$eval('a[href^="tel:"], a[href*="wa.me"], a[href^="mailto:"]', (as) => as.map((a) => a.getAttribute('href')!));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const h of hrefs) expect(h).not.toMatch(/^(tel:|mailto:)$|wa\.me\/$/);
});

test('InBody booking form opens WhatsApp with the details', async ({ page }) => {
  await page.goto('/inbody');
  // Stop the real WhatsApp page from opening; just record what would open.
  await page.evaluate(() => {
    (window as unknown as { __opened: string[] }).__opened = [];
    window.open = (url?: string | URL) => {
      (window as unknown as { __opened: string[] }).__opened.push(String(url));
      return null;
    };
  });
  await page.locator('input[name="name"]').fill('تجربة آلية');
  await page.locator('input[name="phone"]').fill('0500000000');
  await page.locator('select[name="branch"]').selectOption({ index: 1 });
  await page.locator('select[name="goal"]').selectOption({ index: 1 });
  await page.locator('form button[type="submit"]').click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __opened: string[] }).__opened)).toHaveLength(1);
  const url = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened[0]);
  expect(url).toMatch(/^https:\/\/wa\.me\/966\d+\?text=/);
  expect(decodeURIComponent(url)).toContain('0500000000');
});
