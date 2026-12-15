// Server-only module: imported by route handlers and server actions, never by client components.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { adminDb } from './adminDb';
import type { SettleResult } from './moyasar';

// Server side of Tamara payments (https://docs.tamara.co). The life of an order there:
// new → approved (customer paid) → authorised (we confirmed) → captured (shipped; the
// store is only paid out for captured orders) → refunded.

type Money = { amount: number; currency: string };
type TamaraOrder = {
  order_id: string;
  order_reference_id: string;
  status: string;
  total_amount: Money;
  canceled_amount?: Money | null;
};

type ShippingAddress = { full_name?: string; phone?: string; city?: string; address_line1?: string; address_line2?: string | null };
export type CheckoutOrder = {
  id: string;
  order_number: number;
  subtotal: number;
  discount_total: number | null;
  shipping_total: number | null;
  tax_total: number | null;
  total: number;
  shipping_address: ShippingAddress | null;
  coupons: { code: string } | null;
  order_items: { product_id: string | null; product_name: string; quantity: number; price: number; total: number }[];
};
export type CheckoutCustomer = {
  email?: string | null;
  createdAt: string;
  /** Dates of the customer's earlier paid orders, oldest first */
  paidOrders: string[];
};

const TIMEOUT = 15_000;
const UUID = /^[0-9a-f-]{36}$/i;
const PAID = ['authorised', 'updated', 'partially_captured', 'fully_captured', 'partially_refunded'];

const sar = (amount: number | null | undefined): Money => ({ amount: Math.round(Number(amount ?? 0) * 100) / 100, currency: 'SAR' });
const halalas = (amount: number) => Math.round(Number(amount) * 100);

async function tamara<T>(path: string, init: { method?: string; body?: unknown; timeout?: number; idempotencyKey?: string } = {}): Promise<T> {
  const token = process.env.TAMARA_API_TOKEN;
  if (!token) throw new Error('TAMARA_API_TOKEN is not set');
  const res = await fetch(`${process.env.TAMARA_API_URL || 'https://api.tamara.co'}${path}`, {
    method: init.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.idempotencyKey ? { 'X-Idempotency-Key': init.idempotencyKey } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: 'no-store',
    signal: AbortSignal.timeout(init.timeout ?? TIMEOUT),
  });
  if (!res.ok) throw new Error(`Tamara ${init.method ?? 'GET'} ${path} answered ${res.status}: ${(await res.text()).slice(0, 500)}`);
  return (await res.json()) as T;
}

const fetchOrder = (id: string) => tamara<TamaraOrder>(`/orders/${encodeURIComponent(id)}`);

/** 05XXXXXXXX, 5XXXXXXXX or +9665XXXXXXXX → 9665XXXXXXXX */
export function saudiPhone(phone: string) {
  return `966${phone.replace(/\D/g, '').replace(/^(00)?966/, '').replace(/^0/, '')}`;
}

/** Tamara wants dd-mm-yyyy */
export function tamaraDate(iso: string) {
  const [y, m, d] = new Date(iso).toISOString().slice(0, 10).split('-');
  return `${d}-${m}-${y}`;
}

/** The body of POST /checkout. Every amount comes from the saved order, never from the browser. */
export function checkoutBody(order: CheckoutOrder, customer: CheckoutCustomer, origin: string, isMobile: boolean) {
  const ship = order.shipping_address ?? {};
  const [first, ...rest] = (ship.full_name ?? '').trim().split(/\s+/);
  const name = { first_name: first || 'عميل', last_name: rest.join(' ') || first || 'عميل' };
  const phone_number = saudiPhone(ship.phone ?? '');
  const back = (result: string) => `${origin}/api/payments/tamara/callback?order=${order.order_number}&result=${result}`;
  const paid = customer.paidOrders;

  return {
    order_reference_id: order.id,
    order_number: String(order.order_number),
    description: `طلب #${order.order_number}`,
    country_code: 'SA',
    locale: 'ar_SA',
    platform: 'web',
    is_mobile: isMobile,
    total_amount: sar(order.total),
    shipping_amount: sar(order.shipping_total),
    tax_amount: sar(order.tax_total),
    ...(Number(order.discount_total) > 0
      ? { discount: { name: order.coupons?.code ?? 'خصم', amount: sar(order.discount_total) } }
      : {}),
    items: order.order_items.map((i) => ({
      reference_id: i.product_id ?? order.id,
      type: 'Physical',
      name: i.product_name.slice(0, 255),
      sku: i.product_id ?? order.id,
      quantity: i.quantity,
      unit_price: sar(i.price),
      total_amount: sar(i.total),
    })),
    consumer: { ...name, phone_number, ...(customer.email ? { email: customer.email } : {}) },
    shipping_address: {
      ...name,
      line1: ship.address_line1 ?? '',
      line2: ship.address_line2 || '-',
      region: ship.city ?? '',
      city: ship.city ?? '',
      country_code: 'SA',
      phone_number,
    },
    risk_assessment: {
      is_premium_customer: false,
      account_creation_date: tamaraDate(customer.createdAt),
      total_order_count: paid.length,
      date_first_paid: paid.length ? tamaraDate(paid[0]) : null,
      date_last_paid: paid.length ? tamaraDate(paid[paid.length - 1]) : null,
    },
    merchant_url: { success: back('success'), failure: back('failure'), cancel: back('cancel') },
  };
}

/** Opens a Tamara checkout page for one of the customer's own unpaid orders. */
export async function startTamaraCheckout(
  orderNumber: number, user: { id: string; email?: string | null; createdAt: string }, origin: string, isMobile: boolean,
): Promise<{ url: string } | { error: string }> {
  const db = adminDb();
  const { data: order, error } = await db
    .from('orders')
    .select('id, order_number, status, payment_method, payment_status, subtotal, discount_total, shipping_total, tax_total, total, shipping_address, coupons(code), order_items(product_id, product_name, quantity, price, total)')
    .eq('order_number', orderNumber)
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) throw error;
  if (!order || order.payment_method === 'cod') return { error: 'لم نجد طلباً بانتظار الدفع' };
  if (order.payment_status === 'paid') return { error: 'هذا الطلب مدفوع مسبقاً' };
  if (order.payment_status === 'refunded' || order.status === 'cancelled' || order.status === 'refunded') return { error: 'هذا الطلب ملغى' };

  const { data: earlier } = await db.from('orders').select('paid_at').eq('user_id', user.id).eq('payment_status', 'paid')
    .not('paid_at', 'is', null).order('paid_at', { ascending: true });

  const session = await tamara<{ order_id: string; checkout_url: string }>('/checkout', {
    method: 'POST',
    body: checkoutBody(
      order as unknown as CheckoutOrder,
      { email: user.email, createdAt: user.createdAt, paidOrders: (earlier ?? []).map((o) => String(o.paid_at)) },
      origin, isMobile,
    ),
  });

  const { error: saveError } = await db.from('orders')
    .update({ payment_method: 'tamara', payment_ref: session.order_id, payment_status: 'pending', updated_at: new Date().toISOString() })
    .eq('id', order.id).in('payment_status', ['pending', 'failed']);
  if (saveError) throw saveError;
  return { url: session.checkout_url };
}

/** Whether Tamara would currently turn this customer down. When it cannot say in time, the answer is yes, as Tamara advises. */
export async function tamaraEligible(amount: number, phone: string, email?: string | null): Promise<boolean> {
  try {
    const r = await tamara<{ is_eligible?: boolean }>('/pre-checkout/v1/eligibility', {
      method: 'POST',
      timeout: 1000,
      body: { order: sar(amount), customer: { phone_number: saudiPhone(phone), ...(email ? { email } : {}) } },
    });
    return r.is_eligible !== false;
  } catch {
    return true;
  }
}

/**
 * Looks the order up at Tamara (never trusts the query string or webhook body), confirms
 * it there, and records the result here. Safe to call more than once.
 */
export async function settleTamaraOrder(tamaraId: string): Promise<SettleResult> {
  if (!UUID.test(tamaraId)) return { ok: false, message: 'رقم عملية الدفع غير صحيح' };

  let remote = await fetchOrder(tamaraId);
  if (!UUID.test(remote.order_reference_id ?? '')) return { ok: false, message: 'عملية الدفع غير مرتبطة بطلب' };

  const db = adminDb();
  const { data: order, error } = await db
    .from('orders')
    .select('id, order_number, status, total, payment_status, payment_ref')
    .eq('id', remote.order_reference_id)
    .maybeSingle();
  if (error) throw error; // the webhook is sent again later
  if (!order) return { ok: false, message: 'الطلب غير موجود' };

  const orderNumber = Number(order.order_number);
  const fail = (message: string): SettleResult => ({ ok: false, orderNumber, message });
  const current = order.payment_ref === tamaraId;
  const now = new Date().toISOString();

  // Cancelled or refunded in full, here or from Tamara's partner portal
  if (remote.status === 'canceled' || remote.status === 'fully_refunded') {
    if (current) {
      const { error: e } = await db.from('orders').update({ payment_status: 'refunded', updated_at: now })
        .eq('id', order.id).eq('payment_ref', tamaraId).eq('payment_status', 'paid');
      if (e) throw e;
    }
    return fail('تم إلغاء عملية الدفع لهذا الطلب');
  }

  if (order.payment_status === 'paid' && current) return { ok: true, orderNumber };

  if (remote.status === 'declined' || remote.status === 'expired') {
    // Only the latest attempt counts: an older page may expire while a newer one is open
    if (current) {
      const { error: e } = await db.from('orders').update({ payment_status: 'failed', updated_at: now })
        .eq('id', order.id).eq('payment_ref', tamaraId).eq('payment_status', 'pending');
      if (e) throw e;
    }
    return fail(remote.status === 'declined' ? 'لم توافق تمارا على العملية، اختر طريقة دفع أخرى' : 'انتهت مهلة الدفع عبر تمارا، حاول مرة أخرى');
  }

  if (remote.status !== 'approved' && !PAID.includes(remote.status)) return fail('لم تكتمل عملية الدفع بعد');

  // Not confirming an approved order lets it lapse at Tamara, so nothing is collected
  const blocked = order.payment_status === 'paid' ? 'هذا الطلب مدفوع مسبقاً'
    : order.payment_status === 'refunded' || order.status === 'cancelled' || order.status === 'refunded' ? 'هذا الطلب ملغى، تواصل معنا'
    : remote.total_amount.currency !== 'SAR' || halalas(remote.total_amount.amount) !== halalas(order.total) ? 'مبلغ الدفع لا يطابق الطلب، تواصل معنا'
    : null;
  if (blocked) {
    console.error('Tamara order was not accepted; check it in the partner portal', { tamaraId, orderId: order.id, tamaraStatus: remote.status, reason: blocked });
    return fail(blocked);
  }

  if (remote.status === 'approved') {
    try {
      await tamara(`/orders/${encodeURIComponent(tamaraId)}/authorise`, { method: 'POST' });
    } catch (e) {
      // The webhook and the customer's return can arrive together: fine if the other one confirmed it
      remote = await fetchOrder(tamaraId);
      if (!PAID.includes(remote.status)) throw e;
    }
  }

  const { data: saved, error: saveError } = await db.from('orders')
    .update({ payment_method: 'tamara', payment_status: 'paid', payment_ref: tamaraId, paid_at: now, updated_at: now })
    .eq('id', order.id).in('payment_status', ['pending', 'failed'])
    .select('id');
  if (saveError) throw saveError;
  if (!saved?.length) {
    const { data: again } = await db.from('orders').select('payment_ref').eq('id', order.id).maybeSingle();
    if (again?.payment_ref !== tamaraId) {
      console.error('Order was paid twice; cancel one in the Tamara partner portal', { tamaraId, orderId: order.id });
      return fail('هذا الطلب مدفوع مسبقاً، تواصل معنا');
    }
  }
  return { ok: true, orderNumber };
}

/** Tamara signs its webhooks with a JWT (HS256) made with the notification key. */
export function verifyTamaraToken(token: string, secret: string): boolean {
  const [header, payload, signature, extra] = token.split('.');
  if (!header || !payload || !signature || extra !== undefined) return false;
  try {
    if (JSON.parse(Buffer.from(header, 'base64url').toString()).alg !== 'HS256') return false;
    const expected = createHmac('sha256', secret).update(`${header}.${payload}`).digest();
    const given = Buffer.from(signature, 'base64url');
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { exp?: number };
    return typeof exp !== 'number' || exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

/**
 * Keeps Tamara in step with the admin panel: shipping an order captures it, cancelling
 * one that has not shipped cancels it. Returns a warning for the admin, or null.
 */
export async function syncTamaraOrder(
  order: { id: string; payment_method: string; payment_status: string; payment_ref: string | null },
  next: { status: string; payment_status?: string },
): Promise<string | null> {
  if (order.payment_method !== 'tamara' || !order.payment_ref || order.payment_status !== 'paid') return null;
  const ships = next.status === 'shipped' || next.status === 'delivered';
  const cancels = next.status === 'cancelled';
  const refunds = next.status === 'refunded' || next.payment_status === 'refunded';
  if (!ships && !cancels && !refunds) return null;

  const path = encodeURIComponent(order.payment_ref);
  try {
    const remote = await fetchOrder(order.payment_ref);
    if (remote.status === 'canceled' || remote.status === 'fully_refunded') return null;
    const open = remote.status === 'authorised' || remote.status === 'updated';
    const amount = sar(remote.total_amount.amount - (remote.canceled_amount?.amount ?? 0));

    if (cancels && open) {
      await tamara(`/orders/${path}/cancel`, { method: 'POST', body: { total_amount: amount }, idempotencyKey: `cancel-${order.payment_ref}` });
      const { error } = await adminDb().from('orders').update({ payment_status: 'refunded', updated_at: new Date().toISOString() }).eq('id', order.id);
      return error ? 'أُلغيت العملية في تمارا، لكن حدّث حالة الدفع هنا إلى «مسترد».' : null;
    }
    // Refunds send money back, so they are made on purpose in the portal; the webhook updates the order here
    if (cancels || refunds) return 'المبلغ لم يُرد للعميل بعد: نفّذ الاسترداد من بوابة شركاء تمارا.';
    if (open) {
      await tamara('/payments/capture', {
        method: 'POST',
        idempotencyKey: `capture-${order.payment_ref}`,
        body: { order_id: order.payment_ref, total_amount: amount, shipping_info: { shipped_at: new Date().toISOString(), shipping_company: 'Spirit of Fitness' } },
      });
    }
    return null;
  } catch (e) {
    console.error('Tamara did not follow the order status', { orderId: order.id, next }, e);
    return ships
      ? 'تعذر تحصيل المبلغ من تمارا: أكّد الشحن (Capture) من بوابة شركاء تمارا.'
      : 'تعذر الاتصال بتمارا: ألغِ العملية من بوابة شركاء تمارا حتى لا يُحاسَب العميل.';
  }
}
