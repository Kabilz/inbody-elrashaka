/**
 * فحص أمان: بيحاول يسحب كل جدول حساس بالمفتاح العام لوحده (بدون تسجيل دخول)،
 * زي أي مهاجم معاه المفتاح الظاهر في صفحة الموقع.
 *
 * التشغيل:   node scripts/security-probe.mjs
 *
 * المتوقع بعد الإصلاح: كل الجداول الحساسة ترجع "محمي (فاضي)".
 * المنتجات والتصنيفات بترجع بيانات لأنها معروضة في المتجر أصلاً — ده طبيعي.
 */

const URL = 'https://vbqbyoipboiuzipgnbet.supabase.co/rest/v1';
// المفتاح العام نفسه الظاهر في صفحة الموقع — مش سر.
const PUBLIC_KEY = 'sb_publishable_9qi9EvpofmxihjqTudv-QA_lcDB0jTO';

const H = { apikey: PUBLIC_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' };

// جداول حساسة لازم تكون محمية، وجداول عامة طبيعي إنها تظهر
const SENSITIVE = ['orders', 'order_items', 'coupons', 'profiles', 'customer_addresses', 'reviews'];
const PUBLIC_TABLES = ['products', 'categories'];

const line = (label, result) => console.log(`${label.padEnd(42)} ${result}`);

async function readTable(table) {
  const r = await fetch(`${URL}/${table}?select=*&limit=50`, { headers: H });
  const body = await r.json().catch(() => null);
  const rows = Array.isArray(body) ? body.length : 0;
  return { status: r.status, rows, body };
}

async function tryWrite(desc, method, path, payload) {
  const r = await fetch(`${URL}/${path}`, { method, headers: H, body: payload ? JSON.stringify(payload) : undefined });
  const body = await r.json().catch(() => ({}));
  const blocked = r.status >= 400 || (Array.isArray(body) && body.length === 0);
  line(desc, blocked ? `🟢 مرفوض (${r.status})` : `🔴 نجح! ${JSON.stringify(body).slice(0, 80)}`);
}

async function main() {
  console.log('\n=== قراءة الجداول الحساسة (المفروض كلها فاضية) ===\n');
  let leaked = 0;
  for (const t of SENSITIVE) {
    const { status, rows } = await readTable(t);
    if (rows > 0) { leaked++; line(`read ${t}`, `🔴 تسرّب ${rows} صف!`); }
    else line(`read ${t}`, `🟢 محمي (فاضي، ${status})`);
  }

  console.log('\n=== جداول عامة (طبيعي إنها تظهر) ===\n');
  for (const t of PUBLIC_TABLES) {
    const { rows } = await readTable(t);
    line(`read ${t}`, `ℹ️  ${rows} صف (معروض في المتجر)`);
  }

  console.log('\n=== محاولات تعديل (المفروض كلها مرفوضة) ===\n');
  await tryWrite('إضافة منتج وهمي', 'POST', 'products', { name: 'hack', slug: `hack-${Date.now()}`, price: 1 });
  await tryWrite('تغيير سعر منتج', 'PATCH', 'products?is_active=eq.true', { price: 1 });
  await tryWrite('مسح كل المنتجات', 'DELETE', 'products?price=gt.0');
  await tryWrite('قراءة الكوبونات', 'GET', 'coupons?select=code,value');
  await tryWrite('عمل طلب بدون تسجيل دخول', 'POST', 'rpc/place_order', { p_items: [], p_coupon: null, p_address: {} });

  console.log(`\n=== النتيجة: ${leaked === 0 ? '🟢 لا يوجد تسرّب للبيانات الحساسة' : `🔴 ${leaked} جدول مكشوف`} ===\n`);
}

main().catch((e) => console.error('خطأ في الاتصال:', e.message));
