'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import 'moyasar-payment-form/dist/moyasar.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { createClient } from '@/utils/supabase/client';
import { SITE_NAME } from '@/lib/site';
import { TAMARA_PUBLIC_KEY, startTamara } from '@/lib/startTamara';
import TabbyLabel from '@/components/ui/TabbyLabel';
import { TABBY, startTabby } from '@/lib/startTabby';
import { usePageRestored } from '@/lib/usePageRestored';
import s from '../Checkout.module.css';

type Order = { id: string; order_number: number; total: number; payment_method: string; payment_status: string };

export default function PayPage() {
  return (
    <Suspense>
      <Pay />
    </Suspense>
  );
}

function Pay() {
  const router = useRouter();
  const params = useSearchParams();
  const number = params.get('order');
  const returnedError = params.get('error');
  const [order, setOrder] = useState<Order | null>(null);
  const validNumber = !!number && /^\d+$/.test(number);
  const [loaded, setLoaded] = useState<'loading' | 'ready' | 'missing'>('loading');
  const state = validNumber ? loaded : 'missing';
  const publishableKey = process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY;
  const [formError, setFormError] = useState('');
  const mounted = useRef(false);
  const [opening, setOpening] = useState<'tamara' | 'tabby' | 'cod' | null>(null);
  usePageRestored(() => setOpening(null));

  const payWith = async (provider: 'tamara' | 'tabby') => {
    if (!order) return;
    setFormError('');
    setOpening(provider);
    const failed = await (provider === 'tamara' ? startTamara : startTabby)(order.order_number);
    if (failed) {
      setFormError(failed);
      setOpening(null);
    }
  };

  const payOnDelivery = async () => {
    if (!order) return;
    setFormError('');
    setOpening('cod');
    const error = await fetch('/api/payments/cod', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order: order.order_number }),
    }).then(async (res) => res.ok ? null : (await res.json() as { error?: string }).error, () => 'تعذر الاتصال، تحقق من الإنترنت وحاول مرة أخرى');
    if (error === null) return router.replace(`/checkout/success?order=${order.order_number}`);
    setFormError(error ?? 'تعذر تغيير طريقة الدفع، حاول مرة أخرى');
    setOpening(null);
  };

  useEffect(() => {
    if (!validNumber) return;
    // Customers can only read their own orders (database rules)
    createClient()
      .from('orders')
      .select('id, order_number, total, payment_method, payment_status')
      .eq('order_number', Number(number))
      .maybeSingle()
      .then(({ data }) => {
        const o = data as Order | null;
        if (!o || o.payment_method === 'cod') return setLoaded('missing');
        if (o.payment_status === 'paid') return router.replace(`/checkout/success?order=${o.order_number}`);
        setOrder(o);
        setLoaded('ready');
      });
  }, [number, validNumber, router]);

  useEffect(() => {
    if (state !== 'ready' || !order || mounted.current) return;
    const key = publishableKey;
    if (!key) return;
    mounted.current = true;
    import('moyasar-payment-form').then(({ default: Moyasar }) => {
      Moyasar.init({
        element: '.mysr-form',
        language: 'ar',
        publishable_api_key: key,
        amount: Math.round(Number(order.total) * 100), // halalas
        currency: 'SAR',
        description: `طلب #${order.order_number} — ${SITE_NAME}`,
        callback_url: `${window.location.origin}/api/payments/moyasar/callback`,
        methods: ['creditcard', 'applepay'],
        supported_networks: ['mada', 'visa', 'mastercard'],
        // Moyasar rejects the whole form unless this label is in English
        apple_pay: { country: 'SA', label: 'Spirit of Fitness', validate_merchant_url: 'https://api.moyasar.com/v1/applepay/initiate' },
        metadata: { order_id: order.id, order_number: String(order.order_number) },
        fixed_width: false,
        // Must be async: the form refuses a plain function
        on_failure: async (error: unknown) => {
          setFormError(typeof error === 'string' && error ? error : 'لم تكتمل عملية الدفع، حاول مرة أخرى');
        },
      });
    });
  }, [state, order, publishableKey]);

  return (
    <>
      <Header />
      <main className={s.page}>
        <div className="container">
          {state === 'missing' ? (
            <div className={s.empty}>
              <h1>{returnedError ? 'تعذر تأكيد الدفع' : 'لم نجد طلباً بانتظار الدفع'}</h1>
              <p role={returnedError ? 'alert' : undefined}>{returnedError || 'قد يكون الطلب مدفوعاً بالفعل أو لا يخص هذا الحساب.'}</p>
              <Link href="/account" className={s.primaryBtn}>طلباتي</Link>
            </div>
          ) : (
            <section className={s.card} style={{ maxWidth: 520, marginInline: 'auto' }} aria-label="الدفع">
              {state === 'loading' ? (
                <p className={s.muted} role="status">جارٍ تحميل الطلب…</p>
              ) : order && (
                <>
                  <h1 className={s.sectionTitle}>
                    طلب #{order.order_number} — الإجمالي {Number(order.total).toLocaleString('ar-SA')} ر.س
                  </h1>
                  {!publishableKey && !TAMARA_PUBLIC_KEY && !TABBY && <p className={s.submitErr} role="alert">الدفع الإلكتروني غير مفعّل حالياً، اختر الدفع عند الاستلام أو تواصل معنا.</p>}
                  {(returnedError || formError) && <p className={s.submitErr} role="alert">{formError || returnedError}</p>}
                  <div className="mysr-form" />
                  {TAMARA_PUBLIC_KEY && (
                    <button type="button" className={s.secondaryBtn} onClick={() => payWith('tamara')} disabled={!!opening} aria-busy={opening === 'tamara'}>
                      {opening === 'tamara' ? 'جارٍ فتح تمارا…' : 'الدفع عبر تمارا'}
                    </button>
                  )}
                  {TABBY && (
                    <button type="button" className={s.secondaryBtn} onClick={() => payWith('tabby')} disabled={!!opening} aria-busy={opening === 'tabby'}>
                      {opening === 'tabby' ? 'جارٍ فتح تابي…' : <TabbyLabel />}
                    </button>
                  )}
                  <button type="button" className={s.secondaryBtn} onClick={payOnDelivery} disabled={!!opening} aria-busy={opening === 'cod'}>
                    {opening === 'cod' ? 'جارٍ تأكيد الطلب…' : 'الدفع عند الاستلام'}
                  </button>
                </>
              )}
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
