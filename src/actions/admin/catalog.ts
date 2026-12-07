'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { STORE_TAG } from '@/lib/storeCache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/auth';
import { parseOptions } from '@/lib/productOptions';
import { type ActionState, bool, dbError, fail, list, num, optStr, slugify, str } from '@/lib/admin/form';

/** Expire cached store pages so the change shows on the next visit. */
const refreshStore = () => {
  updateTag(STORE_TAG);
  revalidatePath('/', 'layout');
};

/* ── Products ───────────────────────────────────────── */

function readProduct(fd: FormData) {
  const errors: Record<string, string> = {};
  const name = str(fd, 'name');
  const price = num(fd, 'price');
  const sale = num(fd, 'sale_price');
  const stock = num(fd, 'stock_quantity');

  if (!name) errors.name = 'اكتب اسم المنتج';
  if (price === null || Number.isNaN(price) || price < 0) errors.price = 'أدخل سعراً صحيحاً';
  if (sale !== null && (Number.isNaN(sale) || sale < 0)) errors.sale_price = 'أدخل سعراً صحيحاً';
  else if (sale !== null && price !== null && sale >= price) errors.sale_price = 'سعر الخصم يجب أن يكون أقل من السعر الأصلي';
  if (stock !== null && (Number.isNaN(stock) || stock < 0 || !Number.isInteger(stock))) errors.stock_quantity = 'أدخل عدداً صحيحاً';

  const nutrition = ['calories', 'protein', 'carbohydrates', 'fat', 'sugar'] as const;
  const nutritionValues: Record<string, number | null> = {};
  for (const k of nutrition) {
    const v = num(fd, k);
    if (v !== null && (Number.isNaN(v) || v < 0)) errors[k] = 'قيمة غير صحيحة';
    nutritionValues[k] = v === null || Number.isNaN(v) ? null : k === 'calories' ? Math.round(v) : v;
  }

  const qty = stock ?? 0;
  const requestedStatus = str(fd, 'stock_status');
  const stock_status = requestedStatus === 'on_backorder' ? 'on_backorder' : qty > 0 ? 'in_stock' : 'out_of_stock';

  return {
    errors,
    images: list(fd, 'images'),
    row: {
      name,
      slug: slugify(str(fd, 'slug') || name),
      short_description: optStr(fd, 'short_description'),
      description: optStr(fd, 'description'),
      price: price ?? 0,
      sale_price: sale,
      sku: optStr(fd, 'sku'),
      barcode: optStr(fd, 'barcode'),
      stock_quantity: qty,
      stock_status,
      category_id: optStr(fd, 'category_id'),
      brand_id: optStr(fd, 'brand_id'),
      featured: bool(fd, 'featured'),
      is_active: bool(fd, 'is_active'),
      ...nutritionValues,
      serving_size: optStr(fd, 'serving_size'),
      ingredients: optStr(fd, 'ingredients'),
      usage_instructions: optStr(fd, 'usage_instructions'),
      warnings: optStr(fd, 'warnings'),
      seo_title: optStr(fd, 'seo_title'),
      seo_description: optStr(fd, 'seo_description'),
      options: parseOptions(str(fd, 'options')),
    },
  };
}

async function replaceImages(supabase: Awaited<ReturnType<typeof requireAdmin>>['supabase'], productId: string, images: string[]) {
  const del = await supabase.from('product_images').delete().eq('product_id', productId);
  if (del.error) return del.error;
  if (!images.length) return null;
  const ins = await supabase.from('product_images').insert(images.map((url, i) => ({ product_id: productId, url, display_order: i })));
  return ins.error;
}

export async function saveProduct(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { errors, row, images } = readProduct(fd);
  if (Object.keys(errors).length) return fail(errors);

  if (id) {
    const { error } = await supabase.from('products').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) return dbError(error);
    const imgErr = await replaceImages(supabase, id, images);
    if (imgErr) return dbError(imgErr);
    refreshStore();
    return { ok: true, message: 'تم حفظ المنتج' };
  }

  const { data, error } = await supabase.from('products').insert(row).select('id').single();
  if (error) return dbError(error);
  const imgErr = await replaceImages(supabase, data.id, images);
  if (imgErr) return dbError(imgErr);
  refreshStore();
  redirect(`/admin/products?flash=${encodeURIComponent('تمت إضافة المنتج')}`);
}

export async function deleteProduct(id: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) return dbError(error);
  refreshStore();
  return { ok: true, message: 'تم حذف المنتج' };
}

export async function deleteProductAndReturn(id: string): Promise<ActionState> {
  const res = await deleteProduct(id);
  if (!res?.ok) return res;
  redirect(`/admin/products?flash=${encodeURIComponent('تم حذف المنتج')}`);
}

export async function setProductActive(id: string, active: boolean): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('products').update({ is_active: active, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return dbError(error);
  refreshStore();
  return { ok: true, message: active ? 'المنتج ظاهر في المتجر' : 'تم إخفاء المنتج من المتجر' };
}

export async function duplicateProduct(id: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { data: p, error } = await supabase.from('products').select('*, product_images(url, display_order)').eq('id', id).single();
  if (error || !p) return dbError(error ?? { message: 'المنتج غير موجود' });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, created_at, updated_at, product_images, ...rest } = p;
  const { data: copy, error: e2 } = await supabase
    .from('products')
    .insert({ ...rest, name: `${p.name} (نسخة)`, slug: `${p.slug}-copy-${Date.now().toString(36)}`, is_active: false })
    .select('id')
    .single();
  if (e2) return dbError(e2);
  const imgs = ((product_images ?? []) as { url: string; display_order: number }[]).sort((a, b) => a.display_order - b.display_order).map((x) => x.url);
  await replaceImages(supabase, copy.id, imgs);
  refreshStore();
  redirect(`/admin/products/${copy.id}?flash=${encodeURIComponent('تم إنشاء نسخة مخفية من المنتج')}`);
}

/* ── Categories ─────────────────────────────────────── */

export async function saveCategory(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const name = str(fd, 'name');
  const order = num(fd, 'display_order');
  const errors: Record<string, string> = {};
  if (!name) errors.name = 'اكتب اسم التصنيف';
  if (order !== null && (Number.isNaN(order) || !Number.isInteger(order))) errors.display_order = 'أدخل رقماً صحيحاً';
  const slug = slugify(str(fd, 'slug') || name);
  if (!slug) errors.slug = 'اكتب رابطاً مختصراً بالحروف أو الأرقام';
  if (Object.keys(errors).length) return fail(errors);

  const row = {
    name,
    slug,
    description: optStr(fd, 'description'),
    image: list(fd, 'image')[0] ?? null,
    display_order: order ?? 0,
    is_active: bool(fd, 'is_active'),
    seo_title: optStr(fd, 'seo_title'),
    seo_description: optStr(fd, 'seo_description'),
  };

  const { error } = id
    ? await supabase.from('categories').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id)
    : await supabase.from('categories').insert(row);
  if (error) return dbError(error);
  refreshStore();
  redirect(`/admin/categories?flash=${encodeURIComponent(id ? 'تم حفظ التصنيف' : 'تمت إضافة التصنيف')}`);
}

export async function deleteCategory(id: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) return dbError(error);
  refreshStore();
  return { ok: true, message: 'تم حذف التصنيف، وأصبحت منتجاته بلا تصنيف' };
}

/* ── Brands ─────────────────────────────────────────── */

export async function saveBrand(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const name = str(fd, 'name');
  const website = str(fd, 'website');
  const errors: Record<string, string> = {};
  if (!name) errors.name = 'اكتب اسم الماركة';
  if (website && !/^https?:\/\/\S+$/i.test(website)) errors.website = 'الرابط يجب أن يبدأ بـ https://';
  const slug = slugify(str(fd, 'slug') || name);
  if (!slug) errors.slug = 'اكتب رابطاً مختصراً بالحروف أو الأرقام';
  if (Object.keys(errors).length) return fail(errors);

  const row = {
    name,
    slug,
    description: optStr(fd, 'description'),
    logo: list(fd, 'logo')[0] ?? null,
    website: website || null,
    is_active: bool(fd, 'is_active'),
  };

  const { error } = id
    ? await supabase.from('brands').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id)
    : await supabase.from('brands').insert(row);
  if (error) return dbError(error);
  refreshStore();
  redirect(`/admin/brands?flash=${encodeURIComponent(id ? 'تم حفظ الماركة' : 'تمت إضافة الماركة')}`);
}

export async function deleteBrand(id: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('brands').delete().eq('id', id);
  if (error) return dbError(error);
  refreshStore();
  return { ok: true, message: 'تم حذف الماركة' };
}
