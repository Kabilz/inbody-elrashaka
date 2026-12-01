/**
 * Order pricing shared by the cart, the checkout and the tests.
 * The database function public.place_order applies the same rules when an
 * order is actually created, so what the customer sees is what they pay.
 */

export type CouponRule = {
  code: string;
  type: 'percentage' | 'fixed' | 'free_shipping';
  value: number;
  minimum_order: number | null;
  usage_limit: number | null;
  usage_count: number | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean | null;
};

export type ShippingRule = { shipping_fee: number; free_shipping_over: number };

export type Totals = {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  /** How much more to spend for free shipping (0 when already free or switched off). */
  freeShippingRemaining: number;
  couponError: string | null;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function couponProblem(c: CouponRule, subtotal: number, now: Date): string | null {
  if (!c.is_active) return 'رمز الخصم غير صالح';
  if (c.start_date && new Date(c.start_date) > now) return 'الكوبون لم يبدأ بعد';
  if (c.end_date && new Date(c.end_date) < now) return 'انتهت صلاحية الكوبون';
  if (c.usage_limit != null && (c.usage_count ?? 0) >= c.usage_limit) return 'تم استخدام هذا الكوبون بالكامل';
  if (c.minimum_order != null && subtotal < Number(c.minimum_order)) {
    return `الحد الأدنى للطلب لاستخدام هذا الكوبون ${Number(c.minimum_order).toLocaleString('ar-SA')} ر.س`;
  }
  return null;
}

export function computeTotals({
  lines,
  shipping,
  coupon,
  now = new Date(),
}: {
  lines: { price: number; quantity: number }[];
  shipping: ShippingRule;
  coupon?: CouponRule | null;
  now?: Date;
}): Totals {
  const subtotal = round2(lines.reduce((s, l) => s + Number(l.price) * l.quantity, 0));
  if (subtotal === 0) return { subtotal: 0, discount: 0, shipping: 0, total: 0, freeShippingRemaining: 0, couponError: null };

  const couponError = coupon ? couponProblem(coupon, subtotal, now) : null;
  const valid = coupon && !couponError ? coupon : null;

  let discount = 0;
  if (valid?.type === 'percentage') discount = round2((subtotal * Number(valid.value)) / 100);
  if (valid?.type === 'fixed') discount = Math.min(round2(Number(valid.value)), subtotal);

  const afterDiscount = round2(subtotal - discount);
  const fee = Number(shipping.shipping_fee) || 0;
  const freeOver = Number(shipping.free_shipping_over) || 0;
  const reachesFree = freeOver > 0 && afterDiscount >= freeOver;
  const shippingCost = valid?.type === 'free_shipping' || reachesFree ? 0 : fee;

  return {
    subtotal,
    discount,
    shipping: shippingCost,
    total: round2(afterDiscount + shippingCost),
    freeShippingRemaining: shippingCost > 0 && freeOver > 0 ? round2(freeOver - afterDiscount) : 0,
    couponError,
  };
}
