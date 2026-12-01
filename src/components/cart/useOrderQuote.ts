'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useCart } from '@/context/CartContext';
import { computeTotals, type CouponRule, type ShippingRule, type Totals } from '@/lib/pricing';

/**
 * Live order quote for the cart and checkout: shipping rules from the admin's
 * store settings, the applied coupon checked against the database, totals from
 * the same pricing rules the database uses when the order is placed.
 */
export function useOrderQuote() {
  const { items, couponCode, setCouponCode } = useCart();
  const [shipping, setShipping] = useState<ShippingRule | null>(null);
  // Result of the last coupon lookup, remembered with the code it was for
  const [lookup, setLookup] = useState<{ code: string; rule: CouponRule | null } | null>(null);

  // Shipping fee and free-shipping threshold (admin → إعدادات المتجر)
  useEffect(() => {
    let alive = true;
    createClient()
      .from('site_settings')
      .select('value')
      .eq('key', 'store')
      .maybeSingle()
      .then(({ data }) => {
        if (!alive) return;
        const v = (data?.value ?? {}) as Partial<ShippingRule>;
        setShipping({ shipping_fee: Number(v.shipping_fee ?? 0), free_shipping_over: Number(v.free_shipping_over ?? 0) });
      });
    return () => { alive = false; };
  }, []);

  // Check the saved coupon against the database whenever it changes
  useEffect(() => {
    if (!couponCode) return;
    let alive = true;
    createClient()
      .rpc('check_coupon', { p_code: couponCode })
      .then(({ data, error }) => {
        if (alive) setLookup({ code: couponCode, rule: !error && data ? (data as CouponRule) : null });
      });
    return () => { alive = false; };
  }, [couponCode]);

  const checkingCoupon = Boolean(couponCode) && lookup?.code !== couponCode;
  const coupon = couponCode && lookup?.code === couponCode ? lookup.rule : null;
  const couponMissing = Boolean(couponCode) && lookup?.code === couponCode && !lookup.rule;

  const totals: Totals | null = useMemo(() => {
    if (!shipping) return null;
    const t = computeTotals({ lines: items.map((i) => ({ price: i.currentPrice, quantity: i.quantity })), shipping, coupon });
    return couponMissing ? { ...t, couponError: 'رمز الخصم غير صالح' } : t;
  }, [items, shipping, coupon, couponMissing]);

  return { totals, couponCode, setCouponCode, coupon, checkingCoupon, loading: !shipping };
}
