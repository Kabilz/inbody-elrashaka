'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { createClient } from '@/utils/supabase/client';
import { useCart } from '@/context/CartContext';
import { takeTabbyOrder } from '@/lib/startTabby';
import s from '../Checkout.module.css';

type Order = { order_number: number; total: number; payment_method?: string; payment_status?: string; shipping_total: number; discount_total: number; shipping_address: { city?: string; phone?: string } | null };

export default function OrderSuccessPage() {
  return (
    <Suspense>
      <OrderSuccess />
    </Suspense>
  );
}

function OrderSuccess() {
  const number = useSearchParams().get('order');
  const [order, setOrder] = useState<Order | null>(null);

  const { clearCart } = useCart();
  const emptyCart = useRef(clearCart);
  useEffect(() => { emptyCart.current = clearCart; });

  useEffect(() => {
    const n = number;
    if (!n || !/^\d+$/.test(n)) return;
    // Customers can only read their own orders (database rules)
    createClient()
      .from('orders')
      .select('order_number, total, shipping_total, discount_total, shipping_address, payment_method, payment_status')
      .eq('order_number', Number(n))
      .maybeSingle()
      .then(({ data }) => {
        setOrder(data as Order | null);
        if (data && takeTabbyOrder(data.order_number)) emptyCart.current();
      });
  }, [number]);

  return (
    <>
      <Header />
      <main className={s.page}>
        <div className={s.empty} style={{ maxWidth: 520 }}>
          <div style={{ fontSize: '2.6rem', color: 'var(--primary)', marginBottom: 8 }} aria-hidden>
            <i className="fa-solid fa-circle-check" />
          </div>
          <h1>تم استلام طلبك</h1>
          {number && <p style={{ fontSize: '1.1rem', color: 'var(--text-main)', fontWeight: 800 }}>رقم الطلب #{number}</p>}
          {order && (
            <p>
              الإجمالي {Number(order.total).toLocaleString('ar-SA')} ر.س
              {Number(order.shipping_total) > 0 ? ` شامل الشحن ${Number(order.shipping_total).toLocaleString('ar-SA')} ر.س` : '، والشحن مجاني'}
              {order.payment_status === 'paid' ? '، تم الدفع بنجاح.' : order.payment_method !== 'cod' ? '، بانتظار تأكيد الدفع.' : '، الدفع عند الاستلام.'}
            </p>
          )}
          <p>سيتواصل معك فريقنا {order?.shipping_address?.phone ? `على ${order.shipping_address.phone}` : ''} لتأكيد الطلب وموعد التوصيل.</p>
          {order && order.payment_method !== 'cod' && order.payment_status !== 'paid' ? (
            <Link href={`/checkout/pay?order=${order.order_number}`} className={s.primaryBtn}>إكمال الدفع</Link>
          ) : (
            <Link href="/" className={s.primaryBtn}>متابعة التسوق</Link>
          )}
          <Link href="/account" className={s.secondaryBtn}>عرض طلباتي</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
