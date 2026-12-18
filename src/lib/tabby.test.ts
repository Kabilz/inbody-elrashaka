import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { sessionBody, settleTabbyPayment, startTabbyCheckout, syncTabbyOrder, tabbyCategory, tabbyPhone, tabbyRefusal, verifyTabbySecret, type TabbyOrder } from './tabby';
import { TABBY_REFUSAL } from './startTabby';
import { saudiMobile } from './phone';

// Tabby and Supabase are played by a fake fetch: no test reaches a real account.
process.env.TABBY_SECRET_KEY = 'test';
process.env.TABBY_API_URL = 'https://tabby.test';
process.env.NEXT_PUBLIC_TABBY_MERCHANT_CODE = 'shop';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test';
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://db.test';
console.error = () => {};

const ID = '4fdb781f-5e13-4ae2-9dc6-3ee49e3878a3';
const OLD = '769c861d-d2d0-41bb-8932-3fc3cb78b445';
const ORDER = 'b190e5b7-9da7-4e7a-9aa7-fd568eb76c46';

type Row = Record<string, unknown>;
let row: Row;
let remote: { id: string; status: string; amount: string; currency: string; is_test?: boolean; order: { reference_id: string }; captures: { amount: string }[]; refunds: { amount: string }[] };
let calls: { path: string; body: Row | null }[];
let captureFails: boolean;
let rejection: string | null;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Enough of the Supabase filters for these queries: eq, neq, in */
const matches = (params: URLSearchParams) => [...params].every(([k, v]) => {
  if (!(k in row)) return true;
  if (v.startsWith('eq.')) return String(row[k]) === v.slice(3);
  if (v.startsWith('neq.')) return String(row[k]) !== v.slice(4);
  if (v.startsWith('in.(')) return v.slice(4, -1).split(',').includes(String(row[k]));
  return true;
});

globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(String(input instanceof Request ? input.url : input));
  const method = init?.method ?? 'GET';
  const body = init?.body ? JSON.parse(String(init.body)) as Row : null;

  if (url.host === 'db.test') {
    const hit = matches(url.searchParams);
    if (method === 'PATCH' && hit) Object.assign(row, body);
    return json(hit ? [row] : []);
  }

  calls.push({ path: `${method} ${url.pathname}`, body });
  if (url.pathname.endsWith('/captures')) {
    if (captureFails) return json({ error: 'locked' }, 409);
    remote.captures = [{ amount: String(body!.amount) }];
    remote.status = 'CLOSED';
  }
  if (url.pathname.endsWith('/close')) remote.status = 'CLOSED';
  if (url.pathname === '/api/v2/checkout') {
    return json(rejection
      ? { status: 'rejected', payment: { id: ID }, configuration: { available_products: {}, products: { installments: { rejection_reason: rejection } } } }
      : { status: 'created', payment: { id: ID }, configuration: { available_products: { installments: [{ web_url: 'https://checkout.tabby.test/x' }] } } });
  }
  return json(remote);
}) as typeof fetch;

const called = (part: string) => calls.filter((c) => c.path.includes(part));

beforeEach(() => {
  row = {
    id: ORDER, order_number: 55, user_id: 'u1', status: 'pending', payment_method: 'tabby', payment_status: 'pending', payment_ref: ID, paid_at: null,
    discount_total: 20, shipping_total: 25, tax_total: 0, total: 205, created_at: '2026-02-01T10:00:00Z',
    shipping_address: { full_name: 'منى أحمد علي', phone: '0566027755', city: 'الرياض', address_line1: 'العليا' },
    order_items: [{ product_id: OLD, product_name: 'شوفان', quantity: 2, price: 100, products: { categories: { name: 'حبوب' } } }],
  };
  remote = { id: ID, status: 'AUTHORIZED', amount: '205.00', currency: 'SAR', order: { reference_id: '55' }, captures: [], refunds: [] };
  calls = [];
  captureFails = false;
  rejection = null;
});

test('phone formats', () => {
  for (const p of ['0566027755', '566027755', '+966566027755', '966566027755', '00966566027755']) assert.equal(tabbyPhone(p), '+966566027755');
});

test('session body adds up and carries the order and its history', () => {
  const order = row as unknown as TabbyOrder;
  const earlier = { ...order, order_number: 40, payment_status: 'paid', status: 'delivered', payment_method: 'moyasar' };
  const b = sessionBody(order, { email: 'a@b.test', createdAt: '2026-01-31T10:00:00Z' }, [earlier], 'https://shop.test');
  const p = b.payment;
  const items = p.order.items.reduce((n, i) => n + Number(i.unit_price) * i.quantity, 0);
  assert.equal(Number(p.amount), items + Number(p.order.shipping_amount) - Number(p.order.discount_amount));
  assert.equal(p.order.reference_id, '55');
  assert.equal(p.order.items[0].category, 'حبوب');
  assert.equal(p.buyer.phone, '+966566027755');
  assert.equal(p.buyer_history.loyalty_level, 1);
  assert.deepEqual([p.order_history[0].status, p.order_history[0].payment_method], ['complete', 'card']);
  assert.equal(b.merchant_urls.success, 'https://shop.test/api/payments/tabby/callback?order=55&result=success');
});

test('starting checkout stores the payment id; another customer, a paid order or a refusal does not', async () => {
  const user = { id: 'u1', createdAt: '2026-01-31T10:00:00Z' };
  row.payment_ref = null; row.payment_method = 'moyasar';
  rejection = 'order_amount_too_high';
  assert.deepEqual(await startTabbyCheckout(55, user, 'https://shop.test'), { error: TABBY_REFUSAL.order_amount_too_high });
  assert.equal(row.payment_ref, null);
  rejection = null;
  assert.deepEqual(await startTabbyCheckout(55, user, 'https://shop.test'), { url: 'https://checkout.tabby.test/x' });
  assert.equal(row.payment_ref, ID);
  assert.equal(row.payment_method, 'tabby');
  assert.ok('error' in await startTabbyCheckout(55, { ...user, id: 'u2' }, 'https://shop.test'));
  row.payment_status = 'paid';
  assert.ok('error' in await startTabbyCheckout(55, user, 'https://shop.test'));
  assert.equal(called('/checkout').length, 2);
});

test('an authorized payment is recorded and collected once', async () => {
  assert.deepEqual(await settleTabbyPayment(ID), { ok: true, orderNumber: 55 });
  assert.equal(row.payment_status, 'paid');
  assert.deepEqual(await settleTabbyPayment(ID), { ok: true, orderNumber: 55 });
  assert.equal(called('/captures').length, 1);
  assert.deepEqual(called('/captures')[0].body, { amount: '205.00', reference_id: `capture-${ID}` });
});

test('a failed capture is tried again by the next webhook', async () => {
  captureFails = true;
  await assert.rejects(settleTabbyPayment(ID));
  assert.equal(row.payment_status, 'paid');
  captureFails = false;
  assert.equal((await settleTabbyPayment(ID)).ok, true);
  assert.equal(remote.status, 'CLOSED');
});

test('wrong amount, cancelled order or order already paid is released, never collected', async () => {
  for (const change of [{ total: 1 }, { status: 'cancelled' }, { payment_status: 'paid', payment_ref: 'card' }]) {
    const before = { ...row };
    Object.assign(row, change);
    remote.status = 'AUTHORIZED';
    assert.equal((await settleTabbyPayment(ID)).ok, false);
    assert.equal(remote.status, 'CLOSED');
    row = before;
  }
  assert.equal(called('/captures').length, 0);
  assert.equal(called('/close').length, 3);
});

test('unfinished, rejected and expired payments never mark the order paid', async () => {
  remote.status = 'CREATED';
  assert.equal((await settleTabbyPayment(ID)).ok, false);
  assert.equal(row.payment_status, 'pending');
  remote.status = 'REJECTED';
  row.payment_ref = OLD;
  await settleTabbyPayment(ID);
  assert.equal(row.payment_status, 'pending');
  row.payment_ref = ID;
  assert.deepEqual(await settleTabbyPayment(ID), { ok: false, orderNumber: 55, message: TABBY_REFUSAL.not_available });
  assert.equal(row.payment_status, 'failed');
});

test('a full refund made in the dashboard reaches the order; a partial one does not change it', async () => {
  Object.assign(remote, { status: 'CLOSED', captures: [{ amount: '205' }], refunds: [{ amount: '5' }] });
  row.payment_status = 'paid';
  assert.equal((await settleTabbyPayment(ID)).ok, true);
  assert.equal(row.payment_status, 'paid');
  remote.refunds.push({ amount: '200.00' });
  await settleTabbyPayment(ID);
  assert.equal(row.payment_status, 'refunded');
});

test('a test payment is marked as such for the admin', async () => {
  remote.is_test = true;
  await settleTabbyPayment(ID);
  assert.match(String(row.internal_notes), /تجريبي/);
});

const admin = () => ({ id: ORDER, payment_method: 'tabby', payment_status: 'paid', payment_ref: ID });

test('shipping collects a payment that was missed, and nothing otherwise', async () => {
  assert.equal(await syncTabbyOrder(admin(), { status: 'shipped' }), null);
  assert.equal(await syncTabbyOrder(admin(), { status: 'delivered' }), null);
  assert.equal(called('/captures').length, 1);
});

test('cancelling releases an uncollected payment; a collected one only warns', async () => {
  row.payment_status = 'paid';
  assert.equal(await syncTabbyOrder(admin(), { status: 'cancelled' }), null);
  assert.equal(row.payment_status, 'refunded');
  remote.captures = [{ amount: '205.00' }];
  assert.match((await syncTabbyOrder(admin(), { status: 'cancelled' }))!, /الاسترداد/);
  assert.equal(called('/close').length, 1);
});

test('orders paid another way never reach Tabby', async () => {
  await syncTabbyOrder({ ...admin(), payment_method: 'tamara' }, { status: 'shipped' });
  await syncTabbyOrder({ ...admin(), payment_status: 'pending' }, { status: 'cancelled' });
  assert.equal(calls.length, 0);
});

test('pre-scoring follows Tabby, and is open when Tabby does not answer', async () => {
  assert.equal(await tabbyRefusal(205, '0566027755'), null);
  rejection = 'order_amount_too_low';
  assert.equal(await tabbyRefusal(1, '0566027755'), 'order_amount_too_low');
  rejection = 'something_new';
  assert.equal(await tabbyRefusal(1, '0566027755'), 'not_available');
});

test('the test key is refused on the live site', async () => {
  process.env.TABBY_SECRET_KEY = 'sk_test_x'; process.env.VERCEL_ENV = 'production';
  await assert.rejects(settleTabbyPayment(ID), /test key/);
  process.env.TABBY_SECRET_KEY = 'test'; delete process.env.VERCEL_ENV;
});

test('webhook secret', () => {
  assert.equal(verifyTabbySecret('abc', 'abc'), true);
  assert.equal(verifyTabbySecret('abd', 'abc'), false);
  assert.equal(verifyTabbySecret(null, 'abc'), false);
});

test('a category that only says where a product is shown is replaced by what it is', () => {
  assert.equal(tabbyCategory('وصل حديثاً', 'زجاجة شيكر'), 'أدوات رياضية');
  assert.equal(tabbyCategory('وصل حديثاً', 'بدلة تنحيف نسائي'), 'ملابس رياضية');
  assert.equal(tabbyCategory('وصل حديثاً', 'باقة طفل قوي ورشيق ( 5 أشهر )'), 'اشتراكات');
  assert.equal(tabbyCategory(undefined, 'سكر زيرو من اوراق استيفيا'), 'أغذية صحية');
  assert.equal(tabbyCategory('سناكس', 'زجاجة شيكر'), 'سناكس');
});

test('every common way to write a Saudi mobile reaches Tabby as the same number', () => {
  for (const typed of ['0500000001', '500000001', '966500000001', '+966500000001', '+966 50 000 0001', '٠٥٠٠٠٠٠٠٠١']) {
    assert.equal(tabbyPhone(saudiMobile(typed) ?? ''), '+966500000001', typed);
  }
  for (const typed of ['', '05000', '0400000001', '+201000000000']) assert.equal(saudiMobile(typed), null, typed);
});
