/**
 * فحص كامل: بيحاول يسحب كل جدول في قاعدة البيانات بالمفتاح العام
 * (بدون تسجيل دخول) — زي أي مهاجم معاه المفتاح الظاهر في صفحة الموقع.
 *
 * التشغيل:   node scripts/dump-all.mjs
 *
 * ملاحظة: المفتاح العام أصلاً مش بيقدر يجيب قايمة الجداول (الـ root بيرجع 401)،
 * فالقايمة دي كل الجداول اللي في قاعدة البيانات (14 جدول).
 *
 * المتوقع بعد الإصلاح: كل جدول فيه بيانات خاصة يرجع 0 صف (محمي)،
 * والجداول العامة بس (المنتجات، التصنيفات...) اللي بترجع بيانات.
 */

const BASE = 'https://vbqbyoipboiuzipgnbet.supabase.co/rest/v1';
// المفتاح العام نفسه الظاهر في صفحة الموقع — مش سر.
const PUBLIC_KEY = 'sb_publishable_9qi9EvpofmxihjqTudv-QA_lcDB0jTO';

const H = { apikey: PUBLIC_KEY };

// كل الجداول في قاعدة البيانات
const ALL_TABLES = [
  'blog_posts', 'brands', 'categories', 'coupons', 'customer_addresses',
  'homepage_sections', 'offers', 'order_items', 'orders', 'product_images',
  'products', 'profiles', 'reviews', 'site_settings',
];

// الجداول اللي فيها بيانات شخصية/حساسة لازم تتحمي
const SENSITIVE = /order|coupon|profile|address|review/i;

async function dump(table) {
  const r = await fetch(`${BASE}/${table}?select=*`, { headers: H });
  const body = await r.json().catch(() => null);
  const rows = Array.isArray(body) ? body : [];
  return { status: r.status, count: rows.length, sample: rows[0] || null };
}

async function main() {
  console.log(`\nمحاولة سحب كل جدول (${ALL_TABLES.length} جدول) بالمفتاح العام بدون تسجيل دخول:\n`);

  let leaked = 0;
  for (const t of ALL_TABLES) {
    const { status, count, sample } = await dump(t);
    const sensitive = SENSITIVE.test(t);
    if (count > 0) {
      const cols = sample ? Object.keys(sample).slice(0, 6).join(', ') : '';
      if (sensitive) {
        leaked++;
        console.log(`🔴 ${t.padEnd(22)} ${String(count).padStart(4)} صف  تسرّب!  [${cols}]`);
      } else {
        console.log(`🔵 ${t.padEnd(22)} ${String(count).padStart(4)} صف  (عام، معروض في المتجر)`);
      }
    } else {
      console.log(`🟢 ${t.padEnd(22)}    0 صف  (${sensitive ? 'محمي' : 'فاضي'}، ${status})`);
    }
  }

  console.log(`\nالنتيجة: ${leaked === 0 ? '🟢 لا توجد بيانات شخصية مكشوفة' : `🔴 ${leaked} جدول حساس مكشوف`}\n`);
}

main().catch((e) => console.error('خطأ في الاتصال:', e.message));
