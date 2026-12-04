'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { STORE_TAG } from '@/lib/storeCache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/auth';
import { parseISOField } from '@/lib/datetime';
import { type ActionState, dbError, fail, list, num, optStr, slugify, str } from '@/lib/admin/form';
import { HOME_BANNER_SLOTS } from '@/lib/homeBanners';

/* ── Blog ───────────────────────────────────────────── */

export async function savePost(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const errors: Record<string, string> = {};
  const title = str(fd, 'title');
  const status = str(fd, 'status');
  const when = str(fd, 'published_at');
  if (!title) errors.title = 'اكتب عنوان المقال';
  if (!['draft', 'published', 'scheduled'].includes(status)) errors.status = 'اختر حالة المقال';
  const slug = slugify(str(fd, 'slug') || title);
  if (!slug) errors.slug = 'اكتب رابطاً مختصراً';
  let published_at: string | null = null;
  if (when) {
    const iso = parseISOField(when);
    if (!iso) errors.published_at = 'تاريخ غير صحيح';
    else published_at = iso;
  }
  if (status === 'scheduled' && !published_at) errors.published_at = 'حدد موعد النشر';
  if (status === 'published' && !published_at) published_at = new Date().toISOString();
  if (Object.keys(errors).length) return fail(errors);

  const row = {
    title,
    slug,
    excerpt: optStr(fd, 'excerpt'),
    content: optStr(fd, 'content'),
    cover_image: list(fd, 'cover_image')[0] ?? null,
    status,
    published_at,
    seo_title: optStr(fd, 'seo_title'),
    seo_description: optStr(fd, 'seo_description'),
  };
  const { error } = id
    ? await supabase.from('blog_posts').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id)
    : await supabase.from('blog_posts').insert(row);
  if (error) return dbError(error);
  updateTag(STORE_TAG);
  revalidatePath('/blog', 'layout');
  revalidatePath('/admin/blog');
  redirect(`/admin/blog?flash=${encodeURIComponent(status === 'published' ? 'تم نشر المقال' : 'تم حفظ المقال')}`);
}

export async function deletePost(id: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('blog_posts').delete().eq('id', id);
  if (error) return dbError(error);
  updateTag(STORE_TAG);
  revalidatePath('/blog', 'layout');
  revalidatePath('/admin/blog');
  return { ok: true, message: 'تم حذف المقال' };
}

/* ── Homepage hero slides ───────────────────────────── */

export async function saveHeroSlides(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const images = fd.getAll('slide_image').map(String);
  const titles = fd.getAll('slide_title').map(String);
  const descs = fd.getAll('slide_desc').map(String);
  const links = fd.getAll('slide_link').map(String);

  const slides = images
    .map((image, i) => ({ image: image.trim(), title: (titles[i] ?? '').trim(), desc: (descs[i] ?? '').trim(), link: (links[i] ?? '').trim() || '/' }))
    .filter((s) => s.image);

  if (!slides.length) return { ok: false, message: 'أضف شريحة واحدة على الأقل بصورة' };
  const badLink = slides.find((s) => !/^(\/|https?:\/\/)/.test(s.link));
  if (badLink) return { ok: false, message: `رابط الزر "${badLink.link}" يجب أن يبدأ بـ / أو https://` };

  const { error } = await supabase.from('site_settings').upsert({ key: 'hero_slides', value: slides, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) return dbError(error);
  updateTag(STORE_TAG);
  revalidatePath('/', 'layout');
  return { ok: true, message: 'تم تحديث شرائح الصفحة الرئيسية' };
}

/* ── Homepage promo banners ─────────────────────────── */

export async function saveHomeBanners(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const errors: Record<string, string> = {};
  const value: Record<string, { image: string; link: string; alt: string }> = {};
  for (const { key, label } of HOME_BANNER_SLOTS) {
    const image = list(fd, `${key}_image`)[0]?.trim() ?? '';
    const link = str(fd, `${key}_link`);
    const alt = str(fd, `${key}_alt`);
    if (!image) errors[`${key}_image`] = `اختر صورة ${label}`;
    if (!link) errors[`${key}_link`] = 'اكتب الرابط';
    else if (!/^(\/|https?:\/\/)/.test(link)) errors[`${key}_link`] = 'الرابط يجب أن يبدأ بـ / أو https://';
    value[key] = { image, link, alt };
  }
  if (Object.keys(errors).length) return fail(errors);

  const { error } = await supabase.from('site_settings').upsert({ key: 'home_banners', value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) return dbError(error);
  updateTag(STORE_TAG);
  revalidatePath('/', 'layout');
  return { ok: true, message: 'تم تحديث بانرات الصفحة الرئيسية' };
}

/* ── Store settings ─────────────────────────────────── */

export async function saveSettings(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const errors: Record<string, string> = {};
  const name = str(fd, 'name');
  const email = str(fd, 'email');
  const whatsapp = str(fd, 'whatsapp').replace(/[^\d]/g, '');
  const phone = str(fd, 'phone').replace(/[^\d+]/g, '');
  const fee = num(fd, 'shipping_fee');
  const freeOver = num(fd, 'free_shipping_over');

  if (!name) errors.name = 'اكتب اسم المتجر';
  if (email && !/^\S+@\S+\.\S+$/.test(email)) errors.email = 'بريد إلكتروني غير صحيح';
  if (whatsapp && !/^9665\d{8}$/.test(whatsapp)) errors.whatsapp = 'بصيغة 9665XXXXXXXX';
  for (const k of ['instagram', 'snapchat', 'facebook']) {
    const v = str(fd, k);
    if (v && !/^https?:\/\/\S+$/i.test(v)) errors[k] = 'الرابط يجب أن يبدأ بـ https://';
  }
  if (fee !== null && (Number.isNaN(fee) || fee < 0)) errors.shipping_fee = 'قيمة غير صحيحة';
  if (freeOver !== null && (Number.isNaN(freeOver) || freeOver < 0)) errors.free_shipping_over = 'قيمة غير صحيحة';
  if (Object.keys(errors).length) return fail(errors);

  const value = {
    name,
    description: str(fd, 'description'),
    phone,
    whatsapp,
    email,
    instagram: str(fd, 'instagram'),
    snapchat: str(fd, 'snapchat'),
    facebook: str(fd, 'facebook'),
    commercial_register: str(fd, 'commercial_register'),
    vat_number: str(fd, 'vat_number'),
    shipping_fee: fee ?? 0,
    free_shipping_over: freeOver ?? 0,
  };
  const { error } = await supabase.from('site_settings').upsert({ key: 'store', value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) return dbError(error);
  updateTag(STORE_TAG);
  revalidatePath('/', 'layout');
  return { ok: true, message: 'تم حفظ إعدادات المتجر' };
}

/* ── Media ──────────────────────────────────────────── */

export async function deleteMedia(path: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  if (!path || path.includes('..')) return { ok: false, message: 'مسار غير صحيح' };
  const { error } = await supabase.storage.from('media').remove([path]);
  if (error) return { ok: false, message: `تعذر حذف الصورة: ${error.message}` };
  revalidatePath('/admin/media');
  return { ok: true, message: 'تم حذف الصورة' };
}

/* ── Own profile ────────────────────────────────────── */

export async function saveProfile(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase, user } = await requireAdmin();
  const full_name = str(fd, 'full_name');
  if (!full_name) return fail({ full_name: 'اكتب اسمك' });
  const { error } = await supabase.from('profiles').update({ full_name, updated_at: new Date().toISOString() }).eq('id', user.id);
  if (error) return dbError(error);
  await supabase.auth.updateUser({ data: { full_name } });
  revalidatePath('/admin', 'layout');
  return { ok: true, message: 'تم حفظ بياناتك' };
}

export async function changePassword(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase, user } = await requireAdmin();
  const current = str(fd, 'current_password');
  const next = str(fd, 'new_password');
  const confirm = str(fd, 'confirm_password');
  const errors: Record<string, string> = {};
  if (!current) errors.current_password = 'اكتب كلمة المرور الحالية';
  if (next.length < 8) errors.new_password = '8 أحرف على الأقل';
  if (next !== confirm) errors.confirm_password = 'كلمتا المرور غير متطابقتين';
  if (Object.keys(errors).length) return fail(errors);

  const check = await supabase.auth.signInWithPassword({ email: user.email!, password: current });
  if (check.error) return fail({ current_password: 'كلمة المرور الحالية غير صحيحة' });

  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) return { ok: false, message: `تعذر تغيير كلمة المرور: ${error.message}` };
  return { ok: true, message: 'تم تغيير كلمة المرور' };
}
