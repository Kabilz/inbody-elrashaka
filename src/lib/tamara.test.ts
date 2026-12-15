import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { checkoutBody, saudiPhone, settleTamaraOrder, startTamaraCheckout, syncTamaraOrder, tamaraDate, tamaraEligible, verifyTamaraToken } from './tamara';

// Tamara and Supabase are played by a fake fetch: no test reaches the live account.
process.env.TAMARA_API_TOKEN = 'test';
process.env.TAMARA_API_URL = 'https://tamara.test';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test';
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://db.test';
console.error = () => {};

const ID = '4fdb781f-5e13-4ae2-9dc6-3ee49e3878a3';
const OLD = '769c861d-d2d0-41bb-8932-3fc3cb78b445';
const ORDER = 'b190e5b7-9da7-4e7a-9aa7-fd568eb76c46';

type Row = Record<string, unknown>;
let row: Row;
let remote: { status: string; amount: number; canceled?: number };
let calls: { path: string; body: Row | null }[];
let authoriseFails: boolean;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Enough of the Supabase filters for these queries: eq, in */
const matches = (params: URLSearchParams) => [...params].every(([k, v]) => {
  if (!(k in row)) return true;
  if (v.startsWith('eq.')) return String(row[k]) === v.slice(3);
  if (v.startsWith('in.(')) return v.slice(4, -1).split(',').includes(String(row[k]));
  return true;
});

globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(String(input instanceof Request ? input.url : input));
  const method = init?.method ?? 'GET';
  const body = init?.body ? JSON.parse(String(init.body)) as Row : null;

  if (url.host === 'db.test') {
    const hit = matches(url.searchParams);
    if (method === 'PATCH') {
      if (hit) Object.assign(row, body);
      return json(hit ? [row] : []);
    }
    return json(hit ? [row] : []);
  }

  calls.push({ path: `${method} ${url.pathname}`, body });
  if (url.pathname.endsWith('/authorise')) {
    if (authoriseFails) return json({ message: 'already' }, 409);
    remote.status = 'authorised';
    return json({ order_id: ID, status: 'authorised' });
  }
  if (url.pathname.endsWith('/cancel')) { remote.status = 'canceled'; return json({ status: 'canceled' }); }
  if (url.pathname === '/payments/capture') { remote.status = 'fully_captured'; return json({ status: 'fully_captured' }); }
  if (url.pathname === '/checkout') return json({ order_id: ID, checkout_id: 'c', status: 'new', checkout_url: 'https://checkout.tamara.test/x' });
  if (url.pathname === '/pre-checkout/v1/eligibility') return json({ is_eligible: false });
  return json({
    order_id: ID, order_reference_id: ORDER, status: remote.status,
    total_amount: { amount: remote.amount, currency: 'SAR' },
    canceled_amount: { amount: remote.canceled ?? 0, currency: 'SAR' },
  });
}) as typeof fetch;

const called = (part: string) => calls.filter((c) => c.path.includes(part));

beforeEach(() => {
  row = {
    id: ORDER, order_number: 55, user_id: 'u1', status: 'pending', payment_method: 'tamara', payment_status: 'pending', payment_ref: ID, paid_at: null,
    subtotal: 200, discount_total: 20, shipping_total: 25, tax_total: 0, total: 205,
    shipping_address: { full_name: 'منى أحمد علي', phone: '0566027755', city: 'الرياض', address_line1: 'العليا' },
    coupons: { code: 'TEN' }, order_items: [{ product_id: OLD, product_name: 'شوفان', quantity: 2, price: 100, total: 200 }],
  };
  remote = { status: 'approved', amount: 205 };
  calls = [];
  authoriseFails = false;
});

test('phone and date formats', () => {
  for (const p of ['0566027755', '566027755', '+966566027755', '966566027755', '00966566027755']) assert.equal(saudiPhone(p), '966566027755');
  assert.equal(tamaraDate('2026-01-31T10:00:00Z'), '31-01-2026');
});

test('checkout body adds up and carries the order', () => {
  const b = checkoutBody(row as never, { createdAt: '2026-01-31T10:00:00Z', paidOrders: [] }, 'https://shop.test', true);
  const items = b.items.reduce((n, i) => n + i.total_amount.amount, 0);
  assert.equal(b.total_amount.amount, items + b.tax_amount.amount + b.shipping_amount.amount - b.discount!.amount.amount);
  assert.equal(b.order_reference_id, ORDER);
  assert.deepEqual([b.consumer.first_name, b.consumer.last_name], ['منى', 'أحمد علي']);
  assert.equal(b.risk_assessment.date_first_paid, null);
  assert.equal(b.merchant_url.success, 'https://shop.test/api/payments/tamara/callback?order=55&result=success');
});

test('starting checkout stores the Tamara id; another customer or a paid order is refused', async () => {
  const user = { id: 'u1', createdAt: '2026-01-31T10:00:00Z' };
  row.payment_ref = null; row.payment_method = 'moyasar';
  assert.deepEqual(await startTamaraCheckout(55, user, 'https://shop.test', false), { url: 'https://checkout.tamara.test/x' });
  assert.equal(row.payment_ref, ID);
  assert.equal(row.payment_method, 'tamara');
  assert.ok('error' in await startTamaraCheckout(55, { ...user, id: 'u2' }, 'https://shop.test', false));
  row.payment_status = 'paid';
  assert.ok('error' in await startTamaraCheckout(55, user, 'https://shop.test', false));
  assert.equal(called('POST /checkout').length, 1);
});

test('an approved order is authorised once and marked paid', async () => {
  assert.deepEqual(await settleTamaraOrder(ID), { ok: true, orderNumber: 55 });
  assert.equal(row.payment_status, 'paid');
  assert.deepEqual(await settleTamaraOrder(ID), { ok: true, orderNumber: 55 });
  assert.equal(called('/authorise').length, 1);
});

test('wrong amount, cancelled order or order already paid by card is never authorised', async () => {
  remote.amount = 1;
  assert.equal((await settleTamaraOrder(ID)).ok, false);
  remote.amount = 205; row.status = 'cancelled';
  assert.equal((await settleTamaraOrder(ID)).ok, false);
  row.status = 'pending'; row.payment_status = 'paid'; row.payment_ref = 'card';
  assert.equal((await settleTamaraOrder(ID)).ok, false);
  assert.equal(called('/authorise').length, 0);
  assert.equal(row.payment_ref, 'card');
});

test('a failed authorise does not mark the order paid', async () => {
  authoriseFails = true;
  await assert.rejects(settleTamaraOrder(ID));
  assert.equal(row.payment_status, 'pending');
});

test('declined marks the order failed, unless a newer attempt replaced it', async () => {
  remote.status = 'declined';
  row.payment_ref = OLD;
  assert.equal((await settleTamaraOrder(ID)).ok, false);
  assert.equal(row.payment_status, 'pending');
  row.payment_ref = ID;
  await settleTamaraOrder(ID);
  assert.equal(row.payment_status, 'failed');
});

test('a refund made in the portal reaches the order', async () => {
  row.payment_status = 'paid'; remote.status = 'fully_refunded';
  await settleTamaraOrder(ID);
  assert.equal(row.payment_status, 'refunded');
});

const admin = () => ({ id: ORDER, payment_method: 'tamara', payment_status: 'paid', payment_ref: ID });

test('shipping captures once; delivery afterwards does nothing more', async () => {
  remote.status = 'authorised'; remote.canceled = 5;
  assert.equal(await syncTamaraOrder(admin(), { status: 'shipped' }), null);
  assert.equal(await syncTamaraOrder(admin(), { status: 'delivered' }), null);
  assert.equal(called('/payments/capture').length, 1);
  assert.deepEqual(called('/payments/capture')[0].body!.total_amount, { amount: 200, currency: 'SAR' });
});

test('cancelling before shipping cancels; after shipping it only warns', async () => {
  remote.status = 'authorised'; row.payment_status = 'paid';
  assert.equal(await syncTamaraOrder(admin(), { status: 'cancelled' }), null);
  assert.equal(row.payment_status, 'refunded');
  remote.status = 'fully_captured';
  assert.match((await syncTamaraOrder(admin(), { status: 'cancelled' }))!, /بوابة/);
  assert.equal(called('/cancel').length, 1);
});

test('orders paid another way never reach Tamara', async () => {
  await syncTamaraOrder({ ...admin(), payment_method: 'moyasar' }, { status: 'shipped' });
  await syncTamaraOrder({ ...admin(), payment_status: 'pending' }, { status: 'cancelled' });
  assert.equal(calls.length, 0);
});

test('eligibility follows Tamara', async () => {
  assert.equal(await tamaraEligible(205, '0566027755'), false);
});

test('webhook token: only HS256 signed with our key, not expired', () => {
  const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const sign = (h: unknown, p: unknown, key: string) => {
    const d = `${enc(h)}.${enc(p)}`;
    return `${d}.${createHmac('sha256', key).update(d).digest('base64url')}`;
  };
  const exp = Math.floor(Date.now() / 1000) + 60;
  assert.equal(verifyTamaraToken(sign({ alg: 'HS256' }, { exp }, 'k'), 'k'), true);
  assert.equal(verifyTamaraToken(sign({ alg: 'HS256' }, { exp }, 'other'), 'k'), false);
  assert.equal(verifyTamaraToken(sign({ alg: 'none' }, { exp }, 'k'), 'k'), false);
  assert.equal(verifyTamaraToken(sign({ alg: 'HS256' }, { exp: 1 }, 'k'), 'k'), false);
  assert.equal(verifyTamaraToken('', 'k'), false);
});
