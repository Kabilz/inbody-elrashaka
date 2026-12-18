// Server-only module: imported by route handlers and server actions, never by client components.
import { timingSafeEqual } from 'node:crypto';
import { adminDb } from './adminDb';
import type { SettleResult } from './moyasar';
import { TABBY_REFUSAL, type TabbyRefusal } from './startTabby';

// Server side of Tabby payments (https://docs.tabby.ai). The life of a payment there:
// CREATED → AUTHORIZED (customer paid) → captured in full, which makes it CLOSED → refunded.
// CLOSED without a capture means it was cancelled. REJECTED and EXPIRED are final.

type Movement = { amount: string };
type TabbyPayment = {
  id: string;
  status: string;
  is_test?: boolean;
  amount: string;
  currency: string;
  order?: { reference_id?: string | null } | null;
  captures?: Movement[] | null;
  refunds?: Movement[] | null;
};
type Session = {
  status: string;
  payment?: { id: string } | null;
  configuration?: {
    available_products?: { installments?: { web_url?: string }[] };
    products?: { installments?: { rejection_reason?: string | null } };
  };
};

type ShippingAddress = { full_name?: string; phone?: string; city?: string; address_line1?: string; address_line2?: string | null };
type OrderItem = {
  product_id: string | null; product_name: string; quantity: number; price: number;
  products?: { categories: { name: string } | null } | null;
};
export type TabbyOrder = {
  order_number: number;
  status: string;
  payment_method: string;
  payment_status: string;
  discount_total: number | null;
  shipping_total: number | null;
  tax_total: number | null;
  total: number;
  shipping_address: ShippingAddress | null;
  created_at: string;
  order_items: OrderItem[];
};
export type TabbyCustomer = { email?: string | null; createdAt: string };

const TIMEOUT = 15_000;
const UUID = /^[0-9a-f-]{36}$/i;
const ORDER_FIELDS = 'id, order_number, status, payment_method, payment_status, discount_total, shipping_total, tax_total, total, shipping_address, created_at, order_items(product_id, product_name, quantity, price, products(categories(name)))';

const money = (n: number | string | null | undefined) => Number(n ?? 0).toFixed(2);
const halalas = (n: number | string) => Math.round(Number(n) * 100);
const sum = (list?: Movement[] | null) => (list ?? []).reduce((n, m) => n + halalas(m.amount), 0);

async function tabby<T>(path: string, init: { method?: string; body?: unknown; timeout?: number } = {}): Promise<T> {
  const key = process.env.TABBY_SECRET_KEY;
  if (!key) throw new Error('TABBY_SECRET_KEY is not set');
  // With a test key anybody could "pay" a real order with Tabby's published test phone number
  if (key.startsWith('sk_test_') && process.env.VERCEL_ENV === 'production') throw new Error('Tabby test key used on the live site');
  const res = await fetch(`${process.env.TABBY_API_URL || 'https://api.tabby.sa'}${path}`, {
    method: init.method ?? 'GET',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: 'no-store',
    signal: AbortSignal.timeout(init.timeout ?? TIMEOUT),
  });
  if (!res.ok) throw new Error(`Tabby ${init.method ?? 'GET'} ${path} answered ${res.status}: ${(await res.text()).slice(0, 500)}`);
  return (await res.json()) as T;
}

const fetchPayment = (id: string) => tabby<TabbyPayment>(`/api/v2/payments/${encodeURIComponent(id)}`);
const merchantCode = () => {
  const code = process.env.NEXT_PUBLIC_TABBY_MERCHANT_CODE;
  if (!code) throw new Error('NEXT_PUBLIC_TABBY_MERCHANT_CODE is not set');
  return code;
};

/** 05XXXXXXXX, 5XXXXXXXX or 9665XXXXXXXX → +9665XXXXXXXX */
export const tabbyPhone = (phone: string) => `+966${phone.replace(/\D/g, '').replace(/^(00)?966/, '').replace(/^0/, '')}`;

const refusalOf = (session: Session): TabbyRefusal => {
  const reason = session.configuration?.products?.installments?.rejection_reason;
  return reason && reason in TABBY_REFUSAL ? reason as TabbyRefusal : 'not_available';
};

const buyerOf = (order: TabbyOrder, customer: TabbyCustomer) => ({
  name: order.shipping_address?.full_name || 'عميل',
  email: customer.email ?? '',
  phone: tabbyPhone(order.shipping_address?.phone ?? ''),
});
const addressOf = ({ shipping_address: a }: TabbyOrder) => ({
  city: a?.city ?? '',
  address: [a?.address_line1, a?.address_line2].filter(Boolean).join('، '),
});
/** What the product is. "New arrivals" and "summer offers" only say where it is shown, so those are read from its name. */
export const tabbyCategory = (category: string | undefined, name: string): string =>
  category && !['وصل حديثاً', 'عروض الصيف'].includes(category.trim()) ? category
    : /شيكر/.test(name) ? 'أدوات رياضية'
    : /تنحيف|مشد|كورسيه|شرت|سروال|سترة|فيست/.test(name) ? 'ملابس رياضية'
    : /باقة|كورس|اشتراك/.test(name) ? 'اشتراكات'
    : 'أغذية صحية';
const itemsOf = (order: TabbyOrder, origin: string) => order.order_items.map((i) => ({
  ...(i.product_id ? { reference_id: i.product_id, product_url: `${origin}/product/${i.product_id}` } : {}),
  title: i.product_name,
  quantity: i.quantity,
  unit_price: money(i.price),
  category: tabbyCategory(i.products?.categories?.name, i.product_name),
}));
const historyStatus = (o: TabbyOrder) =>
  o.status === 'refunded' || o.payment_status === 'refunded' ? 'refunded'
    : o.status === 'cancelled' || o.payment_status === 'failed' ? 'canceled'
    : o.status === 'delivered' ? 'complete'
    : o.status === 'pending' ? 'new' : 'processing';

/** The body of POST /api/v2/checkout. Every amount comes from the saved order, never from the browser. */
export function sessionBody(order: TabbyOrder, customer: TabbyCustomer, earlier: TabbyOrder[], origin: string) {
  const back = (result: string) => `${origin}/api/payments/tabby/callback?order=${order.order_number}&result=${result}`;
  return {
    payment: {
      amount: money(order.total),
      currency: 'SAR',
      description: `طلب #${order.order_number}`,
      buyer: buyerOf(order, customer),
      shipping_address: addressOf(order),
      order: {
        reference_id: String(order.order_number),
        tax_amount: money(order.tax_total),
        shipping_amount: money(order.shipping_total),
        discount_amount: money(order.discount_total),
        items: itemsOf(order, origin),
      },
      buyer_history: {
        registered_since: new Date(customer.createdAt).toISOString(),
        loyalty_level: earlier.filter((o) => o.payment_status === 'paid').length,
      },
      order_history: earlier.slice(0, 10).map((o) => ({
        purchased_at: new Date(o.created_at).toISOString(),
        amount: money(o.total),
        payment_method: o.payment_method === 'cod' ? 'cod' : 'card',
        status: historyStatus(o),
        buyer: buyerOf(o, customer),
        shipping_address: addressOf(o),
        items: itemsOf(o, origin),
      })),
    },
    lang: 'ar',
    merchant_code: merchantCode(),
    merchant_urls: { success: back('success'), cancel: back('cancel'), failure: back('failure') },
  };
}

/** Opens a Tabby checkout page for one of the customer's own unpaid orders. */
export async function startTabbyCheckout(
  orderNumber: number, user: { id: string; email?: string | null; createdAt: string }, origin: string,
): Promise<{ url: string } | { error: string }> {
  const db = adminDb();
  const { data, error } = await db.from('orders').select(ORDER_FIELDS).eq('order_number', orderNumber).eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  const order = data as unknown as (TabbyOrder & { id: string }) | null;
  if (!order || order.payment_method === 'cod') return { error: 'لم نجد طلباً بانتظار الدفع' };
  if (order.payment_status === 'paid') return { error: 'هذا الطلب مدفوع مسبقاً' };
  if (order.payment_status === 'refunded' || order.status === 'cancelled' || order.status === 'refunded') return { error: 'هذا الطلب ملغى' };

  const { data: earlier } = await db.from('orders').select(ORDER_FIELDS).eq('user_id', user.id).neq('order_number', orderNumber)
    .order('created_at', { ascending: false }).limit(50);

  const session = await tabby<Session>('/api/v2/checkout', {
    method: 'POST',
    body: sessionBody(order, user, (earlier ?? []) as unknown as TabbyOrder[], origin),
  });
  const url = session.configuration?.available_products?.installments?.[0]?.web_url;
  if (session.status !== 'created' || !url || !session.payment?.id) return { error: TABBY_REFUSAL[refusalOf(session)] };

  const { error: saveError } = await db.from('orders')
    .update({ payment_method: 'tabby', payment_ref: session.payment.id, payment_status: 'pending', updated_at: new Date().toISOString() })
    .eq('id', order.id).in('payment_status', ['pending', 'failed']);
  if (saveError) throw saveError;
  return { url };
}

/** Why Tabby would turn this customer down, or null. When it cannot say in time the answer is null, as Tabby advises. */
export async function tabbyRefusal(amount: number, phone: string, email?: string | null): Promise<TabbyRefusal | null> {
  try {
    const session = await tabby<Session>('/api/v2/checkout', {
      method: 'POST',
      timeout: 5000,
      body: {
        payment: { amount: money(amount), currency: 'SAR', buyer: { phone: tabbyPhone(phone), ...(email ? { email } : {}) } },
        lang: 'ar',
        merchant_code: merchantCode(),
      },
    });
    return session.status === 'rejected' ? refusalOf(session) : null;
  } catch {
    return null;
  }
}

/** Collects the whole amount. Repeating it is safe: Tabby recognises the reference. */
async function capture(payment: TabbyPayment) {
  try {
    await tabby(`/api/v2/payments/${payment.id}/captures`, { method: 'POST', body: { amount: payment.amount, reference_id: `capture-${payment.id}` } });
  } catch (e) {
    // The webhook and the customer's return can arrive together: fine if the other one captured it
    if (sum((await fetchPayment(payment.id)).captures) < halalas(payment.amount)) throw e;
  }
}

/**
 * Looks the payment up at Tabby (never trusts the query string or webhook body), records the
 * result here and collects the money. Safe to call more than once.
 */
export async function settleTabbyPayment(paymentId: string): Promise<SettleResult> {
  if (!UUID.test(paymentId)) return { ok: false, message: 'رقم عملية الدفع غير صحيح' };

  const remote = await fetchPayment(paymentId);
  const status = remote.status.toUpperCase();
  const reference = remote.order?.reference_id ?? '';
  if (!/^\d{1,15}$/.test(reference)) return { ok: false, message: 'عملية الدفع غير مرتبطة بطلب' };

  const db = adminDb();
  const { data: order, error } = await db
    .from('orders')
    .select('id, order_number, status, total, payment_status, payment_ref')
    .eq('order_number', Number(reference))
    .maybeSingle();
  if (error) throw error; // the webhook is sent again later
  if (!order) return { ok: false, message: 'الطلب غير موجود' };

  const orderNumber = Number(order.order_number);
  const fail = (message: string): SettleResult => ({ ok: false, orderNumber, message });
  const current = order.payment_ref === paymentId;
  const now = new Date().toISOString();
  const captured = sum(remote.captures);

  // Cancelled before capture or refunded in full, here or from Tabby's dashboard
  if (status === 'CLOSED' && (captured === 0 || sum(remote.refunds) >= captured)) {
    if (current) {
      const { error: e } = await db.from('orders').update({ payment_status: 'refunded', updated_at: now })
        .eq('id', order.id).eq('payment_ref', paymentId).eq('payment_status', 'paid');
      if (e) throw e;
    }
    return fail('تم إلغاء عملية الدفع لهذا الطلب');
  }

  if (status === 'REJECTED' || status === 'EXPIRED') {
    // Only the latest attempt counts: an older page may expire while a newer one is open
    if (current) {
      const { error: e } = await db.from('orders').update({ payment_status: 'failed', updated_at: now })
        .eq('id', order.id).eq('payment_ref', paymentId).eq('payment_status', 'pending');
      if (e) throw e;
    }
    return fail(status === 'REJECTED' ? TABBY_REFUSAL.not_available : 'انتهت مهلة الدفع عبر تابي، حاول مرة أخرى');
  }

  if (status !== 'AUTHORIZED' && status !== 'CLOSED') return fail('لم تكتمل عملية الدفع بعد');

  // Tabby collects an authorized payment by itself after 21 days, so one we refuse is released now
  const refuse = async (message: string) => {
    console.error('Tabby payment was not accepted; check it in the Tabby dashboard', { paymentId, orderId: order.id, tabbyStatus: status, reason: message });
    if (status === 'AUTHORIZED' && captured === 0) await tabby(`/api/v2/payments/${paymentId}/close`, { method: 'POST' });
    return fail(message);
  };

  if (!(order.payment_status === 'paid' && current)) {
    const blocked = order.payment_status === 'paid' ? 'هذا الطلب مدفوع مسبقاً'
      : order.payment_status === 'refunded' || order.status === 'cancelled' || order.status === 'refunded' ? 'هذا الطلب ملغى، تواصل معنا'
      : remote.currency !== 'SAR' || halalas(remote.amount) !== halalas(order.total) ? 'مبلغ الدفع لا يطابق الطلب، تواصل معنا'
      : null;
    if (blocked) return refuse(blocked);

    const { data: saved, error: saveError } = await db.from('orders')
      .update({
        payment_method: 'tabby', payment_status: 'paid', payment_ref: paymentId, paid_at: now, updated_at: now,
        ...(remote.is_test ? { internal_notes: 'دفع تجريبي من تابي: لم يُحصَّل أي مبلغ، لا تشحن الطلب.' } : {}),
      })
      .eq('id', order.id).in('payment_status', ['pending', 'failed'])
      .select('id');
    if (saveError) throw saveError;
    if (!saved?.length) {
      const { data: again } = await db.from('orders').select('payment_ref').eq('id', order.id).maybeSingle();
      if (again?.payment_ref !== paymentId) return refuse('هذا الطلب مدفوع مسبقاً، تواصل معنا');
    }
  }

  // Throws if it fails, so the webhook is sent again; shipping the order tries once more
  if (status === 'AUTHORIZED' && captured < halalas(remote.amount)) await capture(remote);
  return { ok: true, orderNumber };
}

/** Webhooks carry the secret we gave Tabby when registering them (scripts/tabby-webhook.mjs). */
export function verifyTabbySecret(given: string | null, secret: string): boolean {
  const a = Buffer.from(given ?? ''), b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Keeps Tabby in step with the admin panel. The money is normally collected as soon as the
 * customer pays; this catches a collection that failed, and releases one that is cancelled
 * first. Returns a warning for the admin, or null.
 */
export async function syncTabbyOrder(
  order: { id: string; payment_method: string; payment_status: string; payment_ref: string | null },
  next: { status: string; payment_status?: string },
): Promise<string | null> {
  if (order.payment_method !== 'tabby' || !order.payment_ref || order.payment_status !== 'paid') return null;
  const ships = next.status === 'shipped' || next.status === 'delivered';
  const cancels = next.status === 'cancelled' || next.status === 'refunded' || next.payment_status === 'refunded';
  if (!ships && !cancels) return null;

  try {
    const remote = await fetchPayment(order.payment_ref);
    const open = remote.status.toUpperCase() === 'AUTHORIZED';
    const captured = sum(remote.captures);
    if (cancels) {
      if (open && captured === 0) {
        await tabby(`/api/v2/payments/${order.payment_ref}/close`, { method: 'POST' });
        const { error } = await adminDb().from('orders').update({ payment_status: 'refunded', updated_at: new Date().toISOString() }).eq('id', order.id);
        return error ? 'أُلغيت العملية في تابي، لكن حدّث حالة الدفع هنا إلى «مسترد».' : null;
      }
      if (captured === 0 || sum(remote.refunds) >= captured) return null;
      // Refunds send money back, so they are made on purpose in the dashboard; the webhook updates the order here
      return 'المبلغ لم يُرد للعميل بعد: نفّذ الاسترداد من لوحة تابي (merchant.tabby.sa).';
    }
    if (open && captured < halalas(remote.amount)) await capture(remote);
    return null;
  } catch (e) {
    console.error('Tabby did not follow the order status', { orderId: order.id, next }, e);
    return ships
      ? 'تعذر تحصيل المبلغ من تابي: نفّذ التحصيل (Capture) من لوحة تابي.'
      : 'تعذر الاتصال بتابي: ألغِ العملية من لوحة تابي حتى لا يُحاسَب العميل.';
  }
}
