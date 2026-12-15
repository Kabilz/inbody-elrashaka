'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { ORDER_STATUS, PAYMENT_STATUS, count, date, sar } from '@/lib/admin/format';
import styles from './Account.module.css';

type OrderItem = { id: string; product_id: string | null; product_name: string; quantity: number; total: number };
type Address = { full_name?: string; phone?: string; city?: string; address_line1?: string; address_line2?: string };
type Order = {
  id: string;
  order_number: number;
  status: string;
  payment_status: string;
  payment_method: string;
  subtotal: number;
  discount_total: number;
  shipping_total: number;
  tax_total: number;
  total: number;
  shipping_address: Address | null;
  created_at: string;
  order_items: OrderItem[];
};

const PAGE = 10;

const paymentLabel = (o: Order) =>
  o.payment_method === 'cod' && o.payment_status === 'pending'
    ? 'الدفع عند الاستلام'
    : (PAYMENT_STATUS[o.payment_status] ?? PAYMENT_STATUS.pending).label;

const canPayOnline = (o: Order) =>
  o.payment_method === 'moyasar' && (o.payment_status === 'pending' || o.payment_status === 'failed')
  && o.status !== 'cancelled' && o.status !== 'refunded';

/** The signed-in customer's orders, read from the database. */
export default function AccountOrders({ userId }: { userId: string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [hasMore, setHasMore] = useState(false);
  const [busy, setBusy] = useState(false);

  const fetchPage = useCallback(
    (from: number) =>
      createClient()
        .from('orders')
        .select('id, order_number, status, payment_status, payment_method, subtotal, discount_total, shipping_total, tax_total, total, shipping_address, created_at, order_items(id, product_id, product_name, quantity, total)')
        // Database rules already hide other customers' orders, but they let an
        // admin read every order, so the account is filtered here as well.
        .eq('user_id', userId)
        .order('order_number', { ascending: false })
        .range(from, from + PAGE), // one extra row tells whether there are more
    [userId],
  );

  useEffect(() => {
    let active = true;
    fetchPage(0).then(({ data, error }) => {
      if (!active) return;
      if (error) return setState('error');
      setOrders((data as Order[]).slice(0, PAGE));
      setHasMore(data.length > PAGE);
      setState('ready');
    });
    return () => { active = false; };
  }, [fetchPage]);

  const load = async (from: number) => {
    setBusy(true);
    const { data, error } = await fetchPage(from);
    setBusy(false);
    if (error) return setState('error');
    const rows = data as Order[];
    setOrders((prev) => [...prev.slice(0, from), ...rows.slice(0, PAGE)]);
    setHasMore(rows.length > PAGE);
    setState('ready');
  };

  return (
    <section id="orders" className={`${styles.sectionCard} ${styles.ordersCard}`} aria-labelledby="orders-title">
      <h2 id="orders-title" className={styles.sectionTitle}>
        <i className="fa-solid fa-box" aria-hidden></i>
        <span>طلباتي</span>
      </h2>

      {state === 'loading' && <p className={styles.ordersNote} role="status">جارٍ تحميل الطلبات…</p>}

      {state === 'ready' && orders.length === 0 && (
        <div className={styles.ordersNote}>
          <p>لا توجد طلبات حتى الآن. ستظهر هنا بعد أول عملية شراء.</p>
          <Link href="/" className={styles.ordersBtn}>تصفح المنتجات</Link>
        </div>
      )}

      {orders.length > 0 && (
        <ul className={styles.orderList}>
          {orders.map((o) => {
            const status = ORDER_STATUS[o.status] ?? ORDER_STATUS.pending;
            const ship = o.shipping_address;
            return (
              <li key={o.id}>
                <details className={styles.order}>
                  <summary className={styles.orderSummary}>
                    <span className={styles.orderMain}>
                      <b>طلب #{o.order_number}</b>
                      <span className={styles.orderMeta}>{date(o.created_at)}</span>
                    </span>
                    <span className={styles.pill} data-tone={status.tone}>{status.label}</span>
                    <b className={styles.orderTotal}>{sar(o.total)}</b>
                    <i className={`fa-solid fa-chevron-down ${styles.orderChevron}`} aria-hidden></i>
                  </summary>

                  <div className={styles.orderBody}>
                    <ul className={styles.orderItems}>
                      {o.order_items.map((it) => (
                        <li key={it.id}>
                          <span>
                            {it.product_id ? <Link href={`/product/${it.product_id}`}>{it.product_name}</Link> : it.product_name}
                            <span className={styles.orderMeta}> × {count(it.quantity)}</span>
                          </span>
                          <span>{sar(it.total)}</span>
                        </li>
                      ))}
                    </ul>

                    <dl className={styles.orderTotals}>
                      <div><dt>المجموع الفرعي</dt><dd>{sar(o.subtotal)}</dd></div>
                      {Number(o.discount_total) > 0 && <div><dt>الخصم</dt><dd>−{sar(o.discount_total)}</dd></div>}
                      <div><dt>الشحن</dt><dd>{Number(o.shipping_total) > 0 ? sar(o.shipping_total) : 'مجاني'}</dd></div>
                      {Number(o.tax_total) > 0 && <div><dt>الضريبة</dt><dd>{sar(o.tax_total)}</dd></div>}
                      <div><dt>الإجمالي</dt><dd><b>{sar(o.total)}</b></dd></div>
                      <div><dt>الدفع</dt><dd>{paymentLabel(o)}</dd></div>
                      {ship && (
                        <div>
                          <dt>عنوان التوصيل</dt>
                          <dd>{[ship.full_name, ship.address_line1, ship.address_line2, ship.city].filter(Boolean).join('، ')}</dd>
                        </div>
                      )}
                    </dl>

                    {canPayOnline(o) && (
                      <Link href={`/checkout/pay?order=${o.order_number}`} className={styles.ordersBtn}>إكمال الدفع</Link>
                    )}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}

      {state === 'error' && (
        <div className={styles.ordersNote} role="alert">
          <p>تعذر تحميل الطلبات، تحقق من الاتصال وحاول مرة أخرى.</p>
          <button type="button" className={styles.ordersBtn} disabled={busy} onClick={() => load(orders.length)}>إعادة المحاولة</button>
        </div>
      )}

      {state === 'ready' && hasMore && (
        <div className={styles.ordersNote}>
          <button type="button" className={styles.ordersBtn} disabled={busy} aria-busy={busy} onClick={() => load(orders.length)}>
            {busy ? 'جارٍ التحميل…' : 'عرض طلبات أقدم'}
          </button>
        </div>
      )}
    </section>
  );
}
