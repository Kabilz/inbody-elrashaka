import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeTotals, type CouponRule } from './pricing';

const shipping = { shipping_fee: 25, free_shipping_over: 300 };
const NOW = new Date('2026-12-01T12:00:00Z');

const coupon = (over: Partial<CouponRule> = {}): CouponRule => ({
  code: 'SAVE10',
  type: 'percentage',
  value: 10,
  minimum_order: null,
  usage_limit: null,
  usage_count: 0,
  start_date: null,
  end_date: null,
  is_active: true,
  ...over,
});

test('charges the shipping fee from store settings below the free-shipping threshold', () => {
  const t = computeTotals({ lines: [{ price: 99, quantity: 1 }], shipping, now: NOW });
  assert.equal(t.subtotal, 99);
  assert.equal(t.shipping, 25);
  assert.equal(t.total, 124);
  assert.equal(t.freeShippingRemaining, 201);
});

test('ships free once the order reaches the threshold', () => {
  const t = computeTotals({ lines: [{ price: 150, quantity: 2 }], shipping, now: NOW });
  assert.equal(t.shipping, 0);
  assert.equal(t.total, 300);
  assert.equal(t.freeShippingRemaining, 0);
});

test('a threshold of 0 means free shipping is switched off', () => {
  const t = computeTotals({ lines: [{ price: 1000, quantity: 1 }], shipping: { shipping_fee: 25, free_shipping_over: 0 }, now: NOW });
  assert.equal(t.shipping, 25);
});

test('an empty cart costs nothing', () => {
  const t = computeTotals({ lines: [], shipping, now: NOW });
  assert.deepEqual([t.subtotal, t.shipping, t.total], [0, 0, 0]);
});

test('percentage coupon takes its share of the subtotal', () => {
  const t = computeTotals({ lines: [{ price: 99, quantity: 1 }], shipping, coupon: coupon(), now: NOW });
  assert.equal(t.discount, 9.9);
  assert.equal(t.total, 114.1);
  assert.equal(t.couponError, null);
});

test('fixed coupon never discounts more than the subtotal', () => {
  const t = computeTotals({ lines: [{ price: 40, quantity: 1 }], shipping, coupon: coupon({ type: 'fixed', value: 50 }), now: NOW });
  assert.equal(t.discount, 40);
  assert.equal(t.total, 25);
});

test('free-shipping coupon removes the shipping fee', () => {
  const t = computeTotals({ lines: [{ price: 99, quantity: 1 }], shipping, coupon: coupon({ type: 'free_shipping', value: 0 }), now: NOW });
  assert.equal(t.discount, 0);
  assert.equal(t.shipping, 0);
  assert.equal(t.total, 99);
});

test('free-shipping threshold is measured after the discount', () => {
  // 320 − 10% = 288, which is under 300, so shipping applies
  const t = computeTotals({ lines: [{ price: 320, quantity: 1 }], shipping, coupon: coupon(), now: NOW });
  assert.equal(t.shipping, 25);
});

test('rejects a coupon below its minimum order', () => {
  const t = computeTotals({ lines: [{ price: 99, quantity: 1 }], shipping, coupon: coupon({ minimum_order: 200 }), now: NOW });
  assert.equal(t.discount, 0);
  assert.match(t.couponError ?? '', /200|٢٠٠/);
});

test('rejects an expired coupon', () => {
  const t = computeTotals({ lines: [{ price: 99, quantity: 1 }], shipping, coupon: coupon({ end_date: '2026-11-30T00:00:00Z' }), now: NOW });
  assert.equal(t.discount, 0);
  assert.equal(t.couponError, 'انتهت صلاحية الكوبون');
});

test('rejects a coupon that has not started', () => {
  const t = computeTotals({ lines: [{ price: 99, quantity: 1 }], shipping, coupon: coupon({ start_date: '2026-12-05T00:00:00Z' }), now: NOW });
  assert.equal(t.couponError, 'الكوبون لم يبدأ بعد');
});

test('rejects a coupon that reached its usage limit', () => {
  const t = computeTotals({ lines: [{ price: 99, quantity: 1 }], shipping, coupon: coupon({ usage_limit: 5, usage_count: 5 }), now: NOW });
  assert.equal(t.couponError, 'تم استخدام هذا الكوبون بالكامل');
});

test('rejects an inactive coupon', () => {
  const t = computeTotals({ lines: [{ price: 99, quantity: 1 }], shipping, coupon: coupon({ is_active: false }), now: NOW });
  assert.equal(t.couponError, 'رمز الخصم غير صالح');
});

test('rounds money to 2 decimals', () => {
  const t = computeTotals({ lines: [{ price: 33.33, quantity: 3 }], shipping, coupon: coupon({ value: 15 }), now: NOW });
  assert.equal(t.subtotal, 99.99);
  assert.equal(t.discount, 15);
  assert.equal(t.total, 109.99);
});
