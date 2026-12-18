'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import OrderSummary from '@/components/cart/OrderSummary';
import { useCart, productIdOf } from '@/context/CartContext';
import { optionsExtra, optionsLabel, parseOptions } from '@/lib/productOptions';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/utils/supabase/client';
import { useOrderQuote } from '@/components/cart/useOrderQuote';
import TamaraWidget from '@/components/ui/TamaraWidget';
import { TAMARA_PUBLIC_KEY, canUseTamara, startTamara } from '@/lib/startTamara';
import TabbyWidget from '@/components/ui/TabbyWidget';
import TabbyLabel from '@/components/ui/TabbyLabel';
import { TABBY, TABBY_REFUSAL, rememberTabbyOrder, startTabby, tabbyRefusalFor, type TabbyRefusal } from '@/lib/startTabby';
import { saudiMobile } from '@/lib/phone';
import { usePageRestored } from '@/lib/usePageRestored';
import s from './Checkout.module.css';

const CITIES = ['الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الخبر', 'الظهران', 'الطائف', 'تبوك', 'بريدة', 'أبها', 'خميس مشيط', 'حائل', 'جازان', 'نجران', 'الأحساء', 'ينبع', 'القطيف', 'الجبيل'];

// Online payment is offered only where the Moyasar key is configured
const ONLINE_PAYMENT = !!process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY;

const DEFAULT_PAYMENT = ONLINE_PAYMENT ? 'moyasar' : 'cod';

type Fields = { full_name: string; phone: string; city: string; address_line1: string; notes: string };
type Errors = Partial<Record<keyof Fields, string>>;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.full_name.trim()) e.full_name = 'اكتب الاسم الكامل';
  if (!saudiMobile(f.phone)) e.phone = 'رقم جوال سعودي، مثل 05XXXXXXXX';
  if (!f.city.trim()) e.city = 'اختر المدينة';
  if (f.address_line1.trim().length < 5) e.address_line1 = 'اكتب الحي والشارع ورقم المبنى';
  return e;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, couponCode, clearCart, syncItems } = useCart();
  const { user, profile, loading: authLoading } = useAuth();
  const total = useOrderQuote().totals?.total ?? 0;
  const [fields, setFields] = useState<Fields>({ full_name: '', phone: '', city: '', address_line1: '', notes: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [priceNotice, setPriceNotice] = useState('');
  const [chosen, setPayment] = useState<'moyasar' | 'tamara' | 'tabby' | 'cod'>(DEFAULT_PAYMENT);
  // Tabby's answer for one phone number and amount; it stops counting when either changes
  const phone = saudiMobile(fields.phone) ?? '';
  const tabbyFor = `${phone}/${total}`;
  const [tabbyAnswer, setTabbyAnswer] = useState<{ key: string; refusal: TabbyRefusal | null } | null>(null);
  const tabbyRefused = tabbyAnswer?.key === tabbyFor ? tabbyAnswer.refusal : null;
  const payment = chosen === 'tabby' && tabbyRefused ? DEFAULT_PAYMENT : chosen;
  const synced = useRef(false);
  const prefilled = useRef(false);
  usePageRestored(() => setPlacing(false));

  // Prefill name, phone and address from the account
  useEffect(() => {
    if (profile && !prefilled.current) {
      prefilled.current = true;
      setFields((f) => ({ ...f, full_name: f.full_name || profile.fullName || '', phone: f.phone || profile.phone || '', address_line1: f.address_line1 || profile.address || '' }));
    }
  }, [profile]);

  useEffect(() => {
    if (!TABBY || !user || !(total > 0) || !phone) return;
    let alive = true;
    const timer = setTimeout(() => {
      tabbyRefusalFor(total, phone).then((refusal) => { if (alive) setTabbyAnswer({ key: tabbyFor, refusal }); });
    }, 500);
    return () => { alive = false; clearTimeout(timer); };
  }, [user, total, phone, tabbyFor]);

  // Make sure the cart shows today's prices before the customer pays
  useEffect(() => {
    if (synced.current || items.length === 0) return;
    synced.current = true;
    createClient()
      .from('products')
      .select('id, price, sale_price, is_active, options')
      .in('id', [...new Set(items.map(productIdOf))])
      .then(({ data }) => {
        if (!data) return;
        const current: Record<string, { price: number; oldPrice?: number } | null> = {};
        for (const i of items) {
          const p = data.find((d) => d.id === productIdOf(i));
          // A flavour or size that is no longer sold drops the line, like a removed product
          const extra = p ? optionsExtra(parseOptions(p.options), i.options) : null;
          current[i.id] = p && p.is_active && extra !== null
            ? { price: Number(p.sale_price ?? p.price) + extra, oldPrice: p.sale_price ? Number(p.price) + extra : undefined }
            : null;
        }
        const changed = items.some((i) => current[i.id] === null || current[i.id]!.price !== i.currentPrice);
        if (changed) {
          syncItems(current);
          setPriceNotice('تم تحديث السلة بأحدث الأسعار والمنتجات المتوفرة. راجع الإجمالي قبل التأكيد.');
        }
      });
  }, [items, syncItems]);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const found = validate(fields);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    setPlacing(true);
    // Asked before placing the order, so a customer Tamara would turn down keeps the cart
    if (payment === 'tamara' && !(await canUseTamara(total, phone))) {
      setPlacing(false);
      setSubmitError('تمارا غير متاحة لرقم الجوال هذا حالياً، اختر طريقة دفع أخرى.');
      return;
    }
    if (payment === 'tabby' && tabbyAnswer?.key !== tabbyFor) {
      const refusal = await tabbyRefusalFor(total, phone);
      if (refusal) {
        setTabbyAnswer({ key: tabbyFor, refusal });
        setPlacing(false);
        return;
      }
    }
    const { data, error } = await createClient().rpc('place_order', {
      p_items: items.map((i) => ({ product_id: productIdOf(i), options: i.options ?? [], quantity: i.quantity })),
      p_coupon: couponCode || null,
      p_address: { ...fields, phone: phone.replace('+966', '0') },
      p_payment_method: payment,
    });
    if (error) {
      setPlacing(false);
      setSubmitError(error.message || 'تعذر إتمام الطلب، حاول مرة أخرى');
      return;
    }
    const result = data as { order_number: number };
    if (payment === 'tabby') {
      // Tabby asks that the cart survives a cancelled payment: the success page empties it
      rememberTabbyOrder(result.order_number);
      const failed = await startTabby(result.order_number);
      if (failed) router.replace(`/checkout/pay?order=${result.order_number}&error=${encodeURIComponent(failed)}`);
      return;
    }
    clearCart();
    if (payment === 'tamara') {
      const failed = await startTamara(result.order_number);
      // The order is saved: the payment page lets the customer try again or use a card
      if (failed) router.replace(`/checkout/pay?order=${result.order_number}&error=${encodeURIComponent(failed)}`);
      return;
    }
    router.replace(payment === 'moyasar' ? `/checkout/pay?order=${result.order_number}` : `/checkout/success?order=${result.order_number}`);
  };

  if (items.length === 0 && !placing) {
    return (
      <>
        <Header />
        <main className={s.page}>
          <div className={s.empty}>
            <h1>سلتك فارغة</h1>
            <p>أضف منتجات إلى السلة أولاً، ثم أكمل الطلب من هنا.</p>
            <Link href="/" className={s.primaryBtn}>تصفح المنتجات</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className={s.page}>
        <div className="container">
          <h1 className={s.title}>إتمام الطلب</h1>

          <div className={s.layout}>
            <section className={s.card} aria-labelledby="shipping-title">
              {authLoading ? (
                <p className={s.muted} role="status">جارٍ التحقق من الحساب…</p>
              ) : !user ? (
                <div className={s.loginPrompt}>
                  <h2 id="shipping-title">سجّل الدخول لإكمال الطلب</h2>
                  <p>نحتاج حسابك لنرسل لك تحديثات الطلب ونحفظه في سجل طلباتك.</p>
                  <div className={s.actions}>
                    <Link href="/login?next=/checkout" className={s.primaryBtn}>تسجيل الدخول</Link>
                    <Link href="/register" className={s.secondaryBtn}>إنشاء حساب جديد</Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={placeOrder} noValidate>
                  <h2 id="shipping-title" className={s.sectionTitle}>بيانات الشحن</h2>

                  <div className={s.grid}>
                    <div className={s.field}>
                      <label htmlFor="full_name">الاسم الكامل</label>
                      <input id="full_name" value={fields.full_name} onChange={set('full_name')} autoComplete="name" aria-invalid={!!errors.full_name} aria-describedby={errors.full_name ? 'full_name-err' : undefined} />
                      {errors.full_name && <p id="full_name-err" className={s.err}>{errors.full_name}</p>}
                    </div>
                    <div className={s.field}>
                      <label htmlFor="phone">رقم الجوال</label>
                      <input id="phone" value={fields.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" dir="ltr" placeholder="05XXXXXXXX" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'phone-err' : undefined} />
                      {errors.phone && <p id="phone-err" className={s.err}>{errors.phone}</p>}
                    </div>
                    <div className={s.field}>
                      <label htmlFor="city">المدينة</label>
                      <input id="city" list="cities" value={fields.city} onChange={set('city')} autoComplete="address-level2" aria-invalid={!!errors.city} aria-describedby={errors.city ? 'city-err' : undefined} />
                      <datalist id="cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
                      {errors.city && <p id="city-err" className={s.err}>{errors.city}</p>}
                    </div>
                    <div className={`${s.field} ${s.wide}`}>
                      <label htmlFor="address_line1">العنوان</label>
                      <input id="address_line1" value={fields.address_line1} onChange={set('address_line1')} autoComplete="street-address" placeholder="الحي، الشارع، رقم المبنى" aria-invalid={!!errors.address_line1} aria-describedby={errors.address_line1 ? 'address_line1-err' : undefined} />
                      {errors.address_line1 && <p id="address_line1-err" className={s.err}>{errors.address_line1}</p>}
                    </div>
                    <div className={`${s.field} ${s.wide}`}>
                      <label htmlFor="notes">ملاحظات للتوصيل <span className={s.muted}>(اختياري)</span></label>
                      <textarea id="notes" rows={2} value={fields.notes} onChange={set('notes')} />
                    </div>
                  </div>

                  <h2 className={s.sectionTitle}>طريقة الدفع</h2>
                  {ONLINE_PAYMENT && <label className={s.payOption}>
                    <input type="radio" name="payment" value="moyasar" checked={payment === 'moyasar'} onChange={() => setPayment('moyasar')} />
                    <span>
                      <b>الدفع الإلكتروني</b>
                      <span className={s.muted}>مدى، فيزا، ماستركارد أو Apple Pay.</span>
                    </span>
                  </label>}
                  {TAMARA_PUBLIC_KEY && <label className={s.payOption}>
                    <input type="radio" name="payment" value="tamara" checked={payment === 'tamara'} onChange={() => setPayment('tamara')} />
                    <span>
                      <b>تمارا</b>
                      <span className={s.muted}>قسّم المبلغ على دفعات. تظهر لك الخطط والرسوم إن وُجدت قبل التأكيد.</span>
                      <TamaraWidget amount={total} placement="checkout" />
                    </span>
                  </label>}
                  {TABBY && <label className={s.payOption}>
                    <input type="radio" name="payment" value="tabby" checked={payment === 'tabby'} disabled={!!tabbyRefused} onChange={() => setPayment('tabby')} />
                    <span>
                      <TabbyLabel />
                      {tabbyRefused
                        ? <span className={s.err} role="status">{TABBY_REFUSAL[tabbyRefused]}</span>
                        : payment === 'tabby' && <TabbyWidget amount={total} placement="checkout" />}
                    </span>
                  </label>}
                  <label className={s.payOption}>
                    <input type="radio" name="payment" value="cod" checked={payment === 'cod'} onChange={() => setPayment('cod')} />
                    <span>
                      <b>الدفع عند الاستلام</b>
                      <span className={s.muted}>ادفع نقداً أو بالبطاقة لمندوب التوصيل. سنتواصل معك لتأكيد الطلب.</span>
                    </span>
                  </label>

                  {priceNotice && <p className={s.notice} role="status">{priceNotice}</p>}
                  {submitError && <p className={s.submitErr} role="alert">{submitError}</p>}

                  <button type="submit" className={s.primaryBtn} disabled={placing} aria-busy={placing}>
                    {placing ? 'جارٍ تأكيد الطلب…' : payment === 'tamara' ? 'متابعة إلى تمارا' : payment === 'tabby' ? 'متابعة إلى تابي' : payment === 'moyasar' ? 'متابعة إلى الدفع' : 'تأكيد الطلب'}
                  </button>
                </form>
              )}
            </section>

            <aside>
              <OrderSummary>
                <ul className={s.items}>
                  {items.map((i) => (
                    <li key={i.id}>
                      <span>
                        {i.title} <span className={s.muted}>× {i.quantity.toLocaleString('ar-SA')}</span>
                        {i.options?.length ? <span className={s.muted} style={{ display: 'block', fontSize: '.85em' }}>{optionsLabel(i.options)}</span> : null}
                      </span>
                      <span>{(i.currentPrice * i.quantity).toLocaleString('ar-SA')} ر.س</span>
                    </li>
                  ))}
                </ul>
                <Link href="/cart" className={s.backLink}>تعديل السلة</Link>
              </OrderSummary>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
