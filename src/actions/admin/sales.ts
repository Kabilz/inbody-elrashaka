'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { STORE_TAG } from '@/lib/storeCache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/auth';
import { type ActionState, bool, dbError, fail, num, optStr, str } from '@/lib/admin/form';
import { ORDER_STATUS, PAYMENT_STATUS } from '@/lib/admin/format';
import { parseISOField } from '@/lib/datetime';
import { syncTamaraOrder } from '@/lib/tamara';
import { syncTabbyOrder } from '@/lib/tabby';

/* ── Orders ─────────────────────────────────────────── */

const PAYMENT_FIELDS = 'id, payment_method, payment_status, payment_ref';

export async function updateOrder(id: string, _: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const status = str(fd, 'status');
  const payment_status = str(fd, 'payment_status');
  if (!(status in ORDER_STATUS) || !(payment_status in PAYMENT_STATUS)) return { ok: false, message: 'حالة غير معروفة' };

  const { data: before } = await supabase.from('orders').select(PAYMENT_FIELDS).eq('id', id).maybeSingle();
  const { error } = await supabase
    .from('orders')
    .update({ status, payment_status, internal_notes: optStr(fd, 'internal_notes'), updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) return dbError(error);
  const warning = before && (await syncTamaraOrder(before, { status, payment_status }) ?? await syncTabbyOrder(before, { status, payment_status }));
  revalidatePath('/admin', 'layout');
  if (warning) return { ok: false, message: `حُفظ الطلب. ${warning}` };
  return { ok: true, message: 'تم تحديث الطلب' };
}

export async function setOrderStatus(id: string, status: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  if (!(status in ORDER_STATUS)) return { ok: false, message: 'حالة غير معروفة' };
  const { data: before } = await supabase.from('orders').select(PAYMENT_FIELDS).eq('id', id).maybeSingle();
  const { error } = await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return dbError(error);
  const warning = before && (await syncTamaraOrder(before, { status }) ?? await syncTabbyOrder(before, { status }));
  revalidatePath('/admin', 'layout');
  if (warning) return { ok: false, message: `حُفظت الحالة. ${warning}` };
  return { ok: true, message: `حالة الطلب: ${ORDER_STATUS[status].label}` };
}

/* ── Reviews ────────────────────────────────────────── */

export async function setReviewStatus(id: string, status: 'approved' | 'rejected' | 'pending'): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('reviews').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return dbError(error);
  updateTag(STORE_TAG);
  revalidatePath('/', 'layout');
  return { ok: true, message: status === 'approved' ? 'تم نشر التقييم' : status === 'rejected' ? 'تم رفض التقييم' : 'أُعيد التقييم للمراجعة' };
}

export async function deleteReview(id: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('reviews').delete().eq('id', id);
  if (error) return dbError(error);
  updateTag(STORE_TAG);
  revalidatePath('/', 'layout');
  return { ok: true, message: 'تم حذف التقييم' };
}

/* ── Coupons ────────────────────────────────────────── */

// Dates arrive as full UTC times from DateTimeField; anything else is rejected.
const dt = (fd: FormData, k: string) => parseISOField(str(fd, k));

export async function saveCoupon(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const errors: Record<string, string> = {};
  const code = str(fd, 'code').toUpperCase().replace(/\s+/g, '');
  const type = str(fd, 'type');
  const value = num(fd, 'value');
  const minimum = num(fd, 'minimum_order');
  const limit = num(fd, 'usage_limit');
  const start = dt(fd, 'start_date');
  const end = dt(fd, 'end_date');

  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) errors.code = 'من 3 إلى 30 حرفاً إنجليزياً أو رقماً بدون مسافات';
  if (!['percentage', 'fixed', 'free_shipping'].includes(type)) errors.type = 'اختر نوع الخصم';
  if (type !== 'free_shipping') {
    if (value === null || Number.isNaN(value) || value <= 0) errors.value = 'أدخل قيمة الخصم';
    else if (type === 'percentage' && value > 100) errors.value = 'النسبة لا تتجاوز 100';
  }
  if (minimum !== null && (Number.isNaN(minimum) || minimum < 0)) errors.minimum_order = 'قيمة غير صحيحة';
  if (limit !== null && (Number.isNaN(limit) || limit < 1 || !Number.isInteger(limit))) errors.usage_limit = 'أدخل عدداً صحيحاً أكبر من صفر';
  if (start === undefined) errors.start_date = 'تاريخ غير صحيح';
  if (end === undefined) errors.end_date = 'تاريخ غير صحيح';
  if (start && end && end <= start) errors.end_date = 'تاريخ الانتهاء يجب أن يكون بعد البداية';
  if (Object.keys(errors).length) return fail(errors);

  const row = {
    code,
    type,
    value: type === 'free_shipping' ? 0 : value!,
    minimum_order: minimum,
    usage_limit: limit,
    start_date: start ?? null,
    end_date: end ?? null,
    is_active: bool(fd, 'is_active'),
  };
  const { error } = id
    ? await supabase.from('coupons').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id)
    : await supabase.from('coupons').insert(row);
  if (error) return dbError(error);
  revalidatePath('/admin/coupons');
  redirect(`/admin/coupons?flash=${encodeURIComponent(id ? 'تم حفظ الكوبون' : 'تم إنشاء الكوبون')}`);
}

export async function deleteCoupon(id: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) return dbError(error);
  revalidatePath('/admin/coupons');
  return { ok: true, message: 'تم حذف الكوبون' };
}

/* ── Offers ─────────────────────────────────────────── */

export async function saveOffer(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const errors: Record<string, string> = {};
  const title = str(fd, 'title');
  const pct = num(fd, 'discount_percentage');
  const start = dt(fd, 'start_date');
  const end = dt(fd, 'end_date');
  if (!title) errors.title = 'اكتب عنوان العرض';
  if (pct !== null && (Number.isNaN(pct) || pct <= 0 || pct > 100)) errors.discount_percentage = 'نسبة بين 1 و 100';
  if (start === undefined) errors.start_date = 'تاريخ غير صحيح';
  if (end === undefined) errors.end_date = 'تاريخ غير صحيح';
  if (start && end && end <= start) errors.end_date = 'تاريخ الانتهاء يجب أن يكون بعد البداية';
  if (Object.keys(errors).length) return fail(errors);

  const row = {
    title,
    description: optStr(fd, 'description'),
    banner_image: fd.getAll('banner_image').filter(Boolean)[0]?.toString() ?? null,
    discount_percentage: pct,
    start_date: start ?? null,
    end_date: end ?? null,
    is_active: bool(fd, 'is_active'),
  };
  const { error } = id
    ? await supabase.from('offers').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id)
    : await supabase.from('offers').insert(row);
  if (error) return dbError(error);
  updateTag(STORE_TAG);
  revalidatePath('/', 'layout');
  redirect(`/admin/offers?flash=${encodeURIComponent(id ? 'تم حفظ العرض' : 'تمت إضافة العرض')}`);
}

export async function deleteOffer(id: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('offers').delete().eq('id', id);
  if (error) return dbError(error);
  updateTag(STORE_TAG);
  revalidatePath('/', 'layout');
  return { ok: true, message: 'تم حذف العرض' };
}

/* ── Customers ──────────────────────────────────────── */

export async function setCustomerRole(id: string, role: 'admin' | 'customer'): Promise<ActionState> {
  const { supabase, user } = await requireAdmin();
  if (id === user.id) return { ok: false, message: 'لا يمكنك تغيير صلاحية حسابك الحالي' };
  const { error } = await supabase.from('profiles').update({ role, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return dbError(error);
  revalidatePath('/admin', 'layout');
  return { ok: true, message: role === 'admin' ? 'أصبح الحساب مديراً' : 'أُزيلت صلاحية المدير' };
}
