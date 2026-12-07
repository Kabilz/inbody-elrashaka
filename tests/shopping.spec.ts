import { test, expect } from '@playwright/test';
import { cartBadge, clearStorage, isMobile, sitemapPaths } from './helpers';

test.beforeEach(async ({ page }) => clearStorage(page));

test.describe('home page', () => {
  test('hero, product rows and promo banners', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.product-grid').first()).toBeVisible();
    expect(await page.locator('.product-grid').first().locator('> *').count()).toBeGreaterThan(0);

    // Banner images and links are set in the admin, so check they are usable, not which one is where.
    const banners = page.locator('a.promo-banner');
    await expect(banners).toHaveCount(4);
    for (const b of await banners.all()) {
      const href = (await b.getAttribute('href'))!;
      expect(href).toMatch(/^(\/|https:\/\/)/);
      if (href.startsWith('/')) expect((await page.request.get(href)).status(), href).toBeLessThan(400);
      expect(await b.getAttribute('aria-label')).toBeTruthy();
    }
  });

  test('snacks banner opens the snacks category', async ({ page }) => {
    await page.goto('/');
    await page.locator('a.promo-banner[href="/snacks"]').first().click();
    await expect(page).toHaveURL(/\/snacks$/);
    await expect(page.locator('a[href^="/product/"]:visible').first()).toBeVisible();
  });

  test('"view all" links open their category', async ({ page }) => {
    await page.goto('/');
    const links = await page.locator('a', { hasText: 'عرض الكل' }).evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(links.length).toBeGreaterThan(2);
    for (const href of links) {
      const res = await page.goto(href!);
      expect(res?.status(), href!).toBeLessThan(400);
    }
  });
});

test.describe('navigation', () => {
  test('category menu links work and mark the current page', async ({ page }) => {
    const categories = (await (await page.request.get('/api/nav')).json()) as { href: string }[];
    expect(categories.length).toBeGreaterThan(3);
    const menu = page.locator('#site-menu');
    for (const { href } of categories.slice(0, 3)) {
      await page.goto('/');
      await page.getByRole('button', { name: 'فتح القائمة' }).click();
      await menu.locator(`a[href="${href}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
      await page.getByRole('button', { name: 'فتح القائمة' }).click();
      await expect(menu.locator(`a[href="${href}"]`)).toHaveAttribute('aria-current', 'page');
    }
  });

  test('menu closes with Escape and gives focus back', async ({ page }) => {
    await page.goto('/');
    const opener = page.getByRole('button', { name: 'فتح القائمة' });
    await opener.click();
    await expect(page.getByRole('dialog', { name: 'القائمة الرئيسية' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'إغلاق القائمة' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'القائمة الرئيسية' })).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('mobile menu opens, navigates and closes', async ({ page }) => {
    test.skip(!isMobile(page), 'mobile menu');
    await page.goto('/');
    await page.getByRole('button', { name: 'فتح القائمة' }).click();
    const link = page.locator('[class*="mobileMenuLinks"] a', { hasText: 'من نحن' });
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/about$/);
  });

  test('search from the header finds products', async ({ page, request }) => {
    const { products } = await sitemapPaths(request);
    await page.goto(products[0]);
    const title = (await page.locator('h1').innerText()).trim();
    const word = title.split(/\s+/).find((w) => w.length >= 3) ?? title;

    await page.goto('/');
    await page.getByRole('button', { name: 'بحث' }).first().click();
    const input = page.getByPlaceholder('ادخل كلمة البحث').first();
    await input.fill(word);
    await input.press('Enter');
    await expect(page).toHaveURL(/\/search\?q=/);
    await expect(page.locator('h1')).toContainText(word);
    expect(await page.locator('a[href^="/product/"]').count()).toBeGreaterThan(0);
  });

  test('search with no match says so', async ({ page }) => {
    await page.goto('/search?q=zzqqxxnotaproduct');
    // Streaming can briefly leave a hidden copy of the results in the page
    await expect(page.getByText('لم نجد أي منتجات تطابق بحثك').filter({ visible: true })).toBeVisible();
  });

  test('logged-out visitors are sent to login from account and admin', async ({ page }) => {
    await page.goto('/account');
    await expect(page).toHaveURL(/\/login/);
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);
  });

  test('WhatsApp and back-to-top floating buttons', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'تواصل عبر الواتساب' })).toHaveAttribute('href', /wa\.me\/966/);
    await page.evaluate(() => window.scrollTo(0, 3000));
    const top = page.getByRole('button', { name: 'العودة للأعلى' });
    await expect(top).toBeVisible();
    await top.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
  });
});

test.describe('cart', () => {
  test('add from a product card updates the header count', async ({ page }) => {
    await page.goto('/snacks');
    await page.getByRole('button', { name: /أضف للسلة/ }).first().click();
    await expect(page.getByRole('button', { name: /تمت الإضافة/ }).first()).toBeVisible();
    await expect(cartBadge(page).first()).toHaveText('1');
  });

  test('quick view opens, shows the product and adds it to the cart', async ({ page }) => {
    await page.goto('/snacks');
    await page.getByRole('button', { name: 'عرض سريع' }).first().click();
    const close = page.getByRole('button', { name: 'إغلاق' });
    await expect(close).toBeVisible();
    const drawer = close.locator('xpath=..');
    await drawer.getByRole('button', { name: 'أضف للسلة' }).click();
    await expect(cartBadge(page).first()).toHaveText('1');
  });

  test('cart page: quantity, totals, remove and empty state', async ({ page }) => {
    await page.goto('/snacks');
    const add = page.getByRole('button', { name: /أضف للسلة/ });
    await add.nth(0).click();
    await add.nth(1).click();
    await page.goto('/cart');
    await expect(page.getByText('سلة المشتريات')).toBeVisible();
    await expect(page.getByText('2 منتج')).toBeVisible();

    await page.getByRole('button', { name: '+' }).first().click();
    await expect(page.getByText('3 منتج')).toBeVisible();

    await page.getByRole('button', { name: 'حذف المنتج' }).first().click();
    await expect(page.getByText('1 منتج')).toBeVisible();

    await page.getByRole('button', { name: /إفراغ السلة/ }).click();
    await expect(page.getByText('سلتك فارغة!')).toBeVisible();
  });

  test('cart survives a reload', async ({ page }) => {
    await page.goto('/snacks');
    await page.getByRole('button', { name: /أضف للسلة/ }).first().click();
    await page.reload();
    await expect(cartBadge(page).first()).toHaveText('1');
  });

  test('an invalid coupon shows an error', async ({ page }) => {
    await page.goto('/snacks');
    await page.getByRole('button', { name: /أضف للسلة/ }).first().click();
    await page.goto('/cart');
    await page.locator('#coupon-code').fill('NOTAREALCODE123');
    await page.locator('#coupon-code').locator('xpath=following-sibling::button').click();
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('checkout asks a guest to log in and does not take the order', async ({ page }) => {
    await page.goto('/snacks');
    await page.getByRole('button', { name: /أضف للسلة/ }).first().click();
    await page.goto('/cart');
    await page.getByRole('link', { name: /إتمام الطلب/ }).click();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page.locator('main').getByRole('link', { name: 'تسجيل الدخول' })).toHaveAttribute('href', '/login?next=/checkout');
    await expect(page.locator('main').getByRole('link', { name: 'إنشاء حساب جديد' })).toBeVisible();
  });
});

test.describe('product page', () => {
  test('gallery, quantity, add to cart, buy now', async ({ page, request }) => {
    const { products } = await sitemapPaths(request);
    await page.goto(products[0]);
    await expect(page.locator('h1')).toBeVisible();

    await page.locator('[class*="qtyBtnPlus"]').click();
    await page.locator('[class*="qtyBtnPlus"]').click();
    await expect(page.locator('[class*="qtyValueText"]')).toHaveText('3');
    await page.locator('[class*="qtyBtnMinus"]').click();
    await expect(page.locator('[class*="qtyValueText"]')).toHaveText('2');

    await page.locator('[class*="addCartBtn"]').click();
    await expect(cartBadge(page).first()).toHaveText('2');

    await page.locator('[class*="buyNowBtn"]').click();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.getByText('4 منتج')).toBeVisible();
  });

  test('breadcrumb and category link go somewhere real', async ({ page, request }) => {
    const { products } = await sitemapPaths(request);
    await page.goto(products[0]);
    const hrefs = await page.locator('a[class*="catValue"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    for (const h of hrefs) expect((await request.get(h!)).status()).toBeLessThan(400);
  });

  test('share button gives feedback', async ({ page, request, context, browserName }) => {
    test.skip(browserName !== 'chromium');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const { products } = await sitemapPaths(request);
    await page.goto(products[0]);
    await page.evaluate(() => Object.defineProperty(navigator, 'share', { value: undefined }));
    await page.getByRole('button', { name: 'مشاركة المنتج' }).click();
    await expect(page.getByRole('status')).toBeVisible();
  });

  test('favourite button toggles', async ({ page, request }) => {
    const { products } = await sitemapPaths(request);
    await page.goto(products[0]);
    await page.getByRole('button', { name: 'إضافة إلى المفضلة' }).click();
    await expect(page.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();
  });

  test('bundle "add together" puts the products in the cart', async ({ page, request }) => {
    const { products } = await sitemapPaths(request);
    await page.goto(products[0]);
    const bundle = page.locator('[class*="bundleAddBtn"]');
    test.skip((await bundle.count()) === 0, 'no bundle on this product');
    await bundle.click();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.locator('a[href^="/product/"]:visible').first()).toBeVisible();
  });

  test('question/comment box send button does something', async ({ page, request }) => {
    const { products } = await sitemapPaths(request);
    // Read-only: abort every write the page tries, but note that it tried.
    let tried = false;
    await page.route('**/*', (r) => {
      if (r.request().method() === 'GET' || r.request().method() === 'HEAD') return r.continue();
      tried = true;
      return r.abort();
    });
    await page.goto(products[0]);
    const box = page.getByPlaceholder('شاركنا سؤالك أو تعليقك');
    await box.fill('سؤال تجريبي');
    const feedback = page.locator('[role="status"]:visible, [role="alert"]:visible');
    const before = await feedback.count();
    await page.getByRole('button', { name: 'إرسال' }).click();
    await page.waitForTimeout(1000);
    const reacted = tried || (await feedback.count()) > before || (await box.inputValue()) === '';
    expect(reacted, 'clicking إرسال should send, clear the box or show a message').toBe(true);
  });
});

test.describe('blog', () => {
  test('blog list links to posts that open', async ({ page }) => {
    await page.goto('/blog');
    const post = page.locator('a[href^="/blog/"]').first();
    test.skip((await post.count()) === 0, 'no posts');
    await post.click();
    await expect(page).toHaveURL(/\/blog\/.+/);
    await expect(page.locator('h1')).toBeVisible();
  });
});
