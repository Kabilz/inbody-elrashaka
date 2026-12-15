// Server-only module: imported by route handlers, never by client components.
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

// Server side of Moyasar payments. The secret key and the Supabase service
// role key are read here only; neither ever reaches the browser.

type MoyasarPayment = {
  id: string;
  status: string;
  amount: number; // halalas
  currency: string;
  source?: { message?: string | null } | null;
  metadata?: Record<string, string> | null;
};

export type SettleResult =
  | { ok: true; orderNumber: number }
  | { ok: false; orderNumber?: number; message: string };

// Moyasar answers in English; customers read Arabic
const DECLINES: [RegExp, string][] = [
  [/insufficient/i, 'الرصيد غير كافٍ، جرّب بطاقة أخرى'],
  [/expired/i, 'البطاقة منتهية الصلاحية، جرّب بطاقة أخرى'],
  [/limit/i, 'تجاوزت حد الشراء المسموح للبطاقة، جرّب بطاقة أخرى'],
  [/3ds|3-d|authenticat|enrolled/i, 'لم يتم تأكيد العملية من البنك، حاول مرة أخرى'],
];

function declineMessage(message?: string | null) {
  return DECLINES.find(([pattern]) => pattern.test(message ?? ''))?.[1]
    ?? 'رفض البنك عملية الدفع، جرّب بطاقة أخرى أو تواصل مع البنك';
}

function adminDb() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function fetchPayment(id: string): Promise<MoyasarPayment | null> {
  const secret = process.env.MOYASAR_SECRET_KEY;
  if (!secret) throw new Error('MOYASAR_SECRET_KEY is not set');
  const res = await fetch(`https://api.moyasar.com/v1/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Basic ${Buffer.from(`${secret}:`).toString('base64')}` },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return (await res.json()) as MoyasarPayment;
}

/**
 * Looks the payment up at Moyasar (never trusts the query string or webhook body),
 * checks it against the order, and records the result. Safe to call more than once.
 */
export async function settlePayment(paymentId: string): Promise<SettleResult> {
  if (!/^[0-9a-f-]{36}$/i.test(paymentId)) return { ok: false, message: 'رقم عملية الدفع غير صحيح' };

  const payment = await fetchPayment(paymentId);
  if (!payment) return { ok: false, message: 'تعذر التحقق من عملية الدفع' };

  const orderId = payment.metadata?.order_id;
  if (!orderId) return { ok: false, message: 'عملية الدفع غير مرتبطة بطلب' };

  const db = adminDb();
  const { data: order } = await db
    .from('orders')
    .select('id, order_number, total, payment_method, payment_status, payment_ref')
    .eq('id', orderId)
    .maybeSingle();
  if (!order) return { ok: false, message: 'الطلب غير موجود' };

  const orderNumber = Number(order.order_number);
  if (order.payment_status === 'paid') {
    return order.payment_ref === payment.id
      ? { ok: true, orderNumber }
      : { ok: false, orderNumber, message: 'هذا الطلب مدفوع مسبقاً' };
  }

  // A refunded order must not turn back to paid when an old callback is replayed
  if (order.payment_status === 'refunded') return { ok: false, orderNumber, message: 'تم استرداد مبلغ هذا الطلب' };

  // Still waiting for 3-D Secure: not a failure yet
  if (payment.status === 'initiated') return { ok: false, orderNumber, message: 'لم تكتمل عملية الدفع بعد' };

  if (payment.status !== 'paid') {
    await db.from('orders').update({ payment_status: 'failed', updated_at: new Date().toISOString() })
      .eq('id', order.id).in('payment_status', ['pending', 'failed']);
    return { ok: false, orderNumber, message: declineMessage(payment.source?.message) };
  }

  const expected = Math.round(Number(order.total) * 100);
  if (order.payment_method !== 'moyasar' || payment.currency !== 'SAR' || payment.amount !== expected) {
    console.error('Moyasar payment does not match order', { paymentId: payment.id, orderId: order.id, amount: payment.amount, expected });
    return { ok: false, orderNumber, message: 'مبلغ الدفع لا يطابق الطلب، تواصل معنا' };
  }

  const { error } = await db
    .from('orders')
    .update({ payment_status: 'paid', payment_ref: payment.id, paid_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq('id', order.id)
    .in('payment_status', ['pending', 'failed']);
  if (error) {
    console.error('Could not mark order paid', error);
    return { ok: false, orderNumber, message: 'تم الدفع لكن تعذر تحديث الطلب، تواصل معنا' };
  }
  return { ok: true, orderNumber };
}
