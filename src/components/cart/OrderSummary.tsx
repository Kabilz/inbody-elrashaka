'use client';

import { useState, type ReactNode } from 'react';
import { useOrderQuote } from './useOrderQuote';
import s from './OrderSummary.module.css';

const money = (n: number) => `${n.toLocaleString('ar-SA', { maximumFractionDigits: 2 })} ر.س`;

/** Totals block shared by the cart and checkout. `children` renders under the total (buttons etc.). */
export default function OrderSummary({ children, title = 'ملخص الطلب' }: { children?: ReactNode; title?: string }) {
  const { totals, couponCode, setCouponCode, coupon, checkingCoupon, loading } = useOrderQuote();
  const [code, setCode] = useState('');

  const apply = () => {
    const c = code.trim();
    if (c) setCouponCode(c.toUpperCase());
  };

  return (
    <div className={s.summary}>
      <h3 className={s.title}>{title}</h3>

      {loading || !totals ? (
        <div className={s.loading} role="status">جارٍ حساب الإجمالي…</div>
      ) : (
        <>
          <div className={s.row}>
            <span>المجموع الجزئي</span>
            <span>{money(totals.subtotal)}</span>
          </div>

          {totals.discount > 0 && (
            <div className={`${s.row} ${s.discount}`}>
              <span>الخصم ({couponCode})</span>
              <span>−{money(totals.discount)}</span>
            </div>
          )}

          <div className={s.row}>
            <span>الشحن</span>
            {totals.shipping === 0 ? <span className={s.free}>مجاني</span> : <span>{money(totals.shipping)}</span>}
          </div>

          {totals.freeShippingRemaining > 0 && (
            <p className={s.hint}>أضف منتجات بقيمة {money(totals.freeShippingRemaining)} للحصول على شحن مجاني</p>
          )}

          <div className={`${s.row} ${s.total}`}>
            <span>الإجمالي</span>
            <span>{money(totals.total)}</span>
          </div>
        </>
      )}

      {/* Coupon */}
      <div className={s.coupon}>
        {couponCode && !totals?.couponError ? (
          <div className={s.couponApplied}>
            <span>
              <i className="fa-solid fa-ticket" aria-hidden /> الكوبون <b dir="ltr">{couponCode}</b>
              {coupon?.type === 'free_shipping' ? ' (شحن مجاني)' : ''}
            </span>
            <button type="button" onClick={() => setCouponCode('')} className={s.linkBtn}>إزالة</button>
          </div>
        ) : (
          <>
            <label htmlFor="coupon-code" className={s.couponLabel}>كوبون الخصم</label>
            <div className={s.couponRow}>
              <input
                id="coupon-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}
                placeholder="أدخل الرمز"
                dir="ltr"
                autoComplete="off"
                className={s.couponInput}
                aria-invalid={Boolean(couponCode && totals?.couponError)}
                aria-describedby={couponCode && totals?.couponError ? 'coupon-error' : undefined}
              />
              <button type="button" onClick={apply} disabled={!code.trim() || checkingCoupon} className={s.applyBtn}>
                {checkingCoupon ? 'جارٍ التحقق…' : 'تطبيق'}
              </button>
            </div>
            {couponCode && totals?.couponError && (
              <p id="coupon-error" role="alert" className={s.error}>
                {totals.couponError}
                <button type="button" onClick={() => setCouponCode('')} className={s.linkBtn}>إزالة</button>
              </p>
            )}
          </>
        )}
      </div>

      {children}
    </div>
  );
}
