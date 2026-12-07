'use client';

import Link from 'next/link';
import { saveProduct } from '@/actions/admin/catalog';
import { ActionForm, ImagePicker, SubmitButton, errProps } from '@/components/admin/client';
import { Field, Panel, Toggle, btn, inputClass, textareaClass } from '@/components/admin/ui';
import { parseOptions } from '@/lib/productOptions';
import { OptionsEditor } from './OptionsEditor';

type Opt = { id: string; name: string };
export type ProductRow = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  price: number;
  sale_price: number | null;
  sku: string | null;
  barcode: string | null;
  stock_quantity: number | null;
  stock_status: string | null;
  category_id: string | null;
  brand_id: string | null;
  featured: boolean | null;
  is_active: boolean | null;
  calories: number | null;
  protein: number | null;
  carbohydrates: number | null;
  fat: number | null;
  sugar: number | null;
  serving_size: string | null;
  ingredients: string | null;
  usage_instructions: string | null;
  warnings: string | null;
  seo_title: string | null;
  seo_description: string | null;
  options?: unknown;
};

export function ProductForm({ product, images = [], categories, brands }: { product?: ProductRow; images?: string[]; categories: Opt[]; brands: Opt[] }) {
  const p = product;
  return (
    <ActionForm action={saveProduct.bind(null, p?.id ?? null)}>
      {(state) => {
        const e = state?.errors ?? {};
        return (
          <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
            <div className="space-y-6">
              <Panel title="البيانات الأساسية">
                <div className="grid gap-5">
                  <Field label="اسم المنتج" name="name" error={e.name}>
                    <input id="name" name="name" required defaultValue={p?.name} className={inputClass} {...errProps(state, 'name')} />
                  </Field>
                  <Field label="وصف مختصر" name="short_description" hint="يظهر تحت اسم المنتج في البطاقات، سطر أو سطرين.">
                    <input id="short_description" name="short_description" defaultValue={p?.short_description ?? ''} className={inputClass} maxLength={200} />
                  </Field>
                  <Field label="الوصف الكامل" name="description">
                    <textarea id="description" name="description" rows={7} defaultValue={p?.description ?? ''} className={textareaClass} />
                  </Field>
                </div>
              </Panel>

              <Panel title="الصور" description="الصورة الأولى هي التي تظهر في بطاقة المنتج. يمكنك تغيير الترتيب بالأسهم.">
                <ImagePicker name="images" multiple folder="products" label="صور المنتج" defaultValue={images} hint="PNG أو JPG أو WebP، حتى 5 ميجابايت لكل صورة." />
              </Panel>

              <Panel title="السعر والمخزون">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="السعر (ر.س)" name="price" error={e.price}>
                    <input id="price" name="price" type="number" step="0.01" min="0" inputMode="decimal" required defaultValue={p?.price ?? ''} className={inputClass} dir="ltr" {...errProps(state, 'price')} />
                  </Field>
                  <Field label="السعر بعد الخصم (ر.س)" name="sale_price" error={e.sale_price} hint="اتركه فارغاً إن لم يكن هناك خصم.">
                    <input id="sale_price" name="sale_price" type="number" step="0.01" min="0" inputMode="decimal" defaultValue={p?.sale_price ?? ''} className={inputClass} dir="ltr" {...errProps(state, 'sale_price')} />
                  </Field>
                  <Field label="الكمية المتوفرة" name="stock_quantity" error={e.stock_quantity}>
                    <input id="stock_quantity" name="stock_quantity" type="number" step="1" min="0" inputMode="numeric" defaultValue={p?.stock_quantity ?? 0} className={inputClass} dir="ltr" {...errProps(state, 'stock_quantity')} />
                  </Field>
                  <Field label="عند نفاد الكمية" name="stock_status">
                    <select id="stock_status" name="stock_status" defaultValue={p?.stock_status === 'on_backorder' ? 'on_backorder' : 'auto'} className={inputClass}>
                      <option value="auto">يظهر «نفدت الكمية»</option>
                      <option value="on_backorder">يقبل الطلب المسبق</option>
                    </select>
                  </Field>
                  <Field label="رمز المنتج (SKU)" name="sku">
                    <input id="sku" name="sku" defaultValue={p?.sku ?? ''} className={inputClass} dir="ltr" />
                  </Field>
                  <Field label="الباركود" name="barcode">
                    <input id="barcode" name="barcode" defaultValue={p?.barcode ?? ''} className={inputClass} dir="ltr" inputMode="numeric" />
                  </Field>
                </div>
              </Panel>

              <Panel title="خيارات المنتج" description="النكهات أو المقاسات أو غيرها. يختار العميل قيمة قبل الإضافة للسلة، وتُضاف زيادة السعر إن وُجدت.">
                <OptionsEditor defaultValue={parseOptions(p?.options)} />
              </Panel>

              <Panel title="القيمة الغذائية" description="لكل حصة. اترك الحقول فارغة إن لم تنطبق على المنتج.">
                <div className="grid gap-5 sm:grid-cols-3">
                  <Field label="حجم الحصة" name="serving_size">
                    <input id="serving_size" name="serving_size" defaultValue={p?.serving_size ?? ''} placeholder="مثال: 30 جم" className={inputClass} />
                  </Field>
                  {([
                    ['calories', 'السعرات'],
                    ['protein', 'البروتين (جم)'],
                    ['carbohydrates', 'الكربوهيدرات (جم)'],
                    ['fat', 'الدهون (جم)'],
                    ['sugar', 'السكر (جم)'],
                  ] as const).map(([k, label]) => (
                    <Field key={k} label={label} name={k} error={e[k]}>
                      <input id={k} name={k} type="number" step="0.1" min="0" inputMode="decimal" defaultValue={p?.[k] ?? ''} className={inputClass} dir="ltr" {...errProps(state, k)} />
                    </Field>
                  ))}
                </div>
                <div className="mt-5 grid gap-5">
                  <Field label="المكونات" name="ingredients" hint="افصل بين المكونات بفاصلة.">
                    <textarea id="ingredients" name="ingredients" rows={3} defaultValue={p?.ingredients ?? ''} className={textareaClass} />
                  </Field>
                  <Field label="طريقة الاستخدام" name="usage_instructions">
                    <textarea id="usage_instructions" name="usage_instructions" rows={3} defaultValue={p?.usage_instructions ?? ''} className={textareaClass} />
                  </Field>
                  <Field label="تحذيرات" name="warnings">
                    <textarea id="warnings" name="warnings" rows={2} defaultValue={p?.warnings ?? ''} className={textareaClass} />
                  </Field>
                </div>
              </Panel>

              <Panel title="الظهور في محركات البحث">
                <div className="grid gap-5">
                  <Field label="رابط المنتج" name="slug" error={e.slug} hint="يُنشأ من الاسم تلقائياً إن تركته فارغاً.">
                    <input id="slug" name="slug" defaultValue={p?.slug ?? ''} className={inputClass} {...errProps(state, 'slug')} />
                  </Field>
                  <Field label="عنوان الصفحة" name="seo_title">
                    <input id="seo_title" name="seo_title" defaultValue={p?.seo_title ?? ''} maxLength={70} className={inputClass} />
                  </Field>
                  <Field label="وصف الصفحة" name="seo_description" hint="حتى 160 حرفاً تظهر في نتائج البحث.">
                    <textarea id="seo_description" name="seo_description" rows={2} maxLength={160} defaultValue={p?.seo_description ?? ''} className={textareaClass} />
                  </Field>
                </div>
              </Panel>
            </div>

            <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
              <Panel title="النشر">
                <div className="divide-y divide-a-rule">
                  <div className="pb-3"><Toggle name="is_active" label="ظاهر في المتجر" defaultChecked={p ? !!p.is_active : true} /></div>
                  <div className="pt-3"><Toggle name="featured" label="منتج مميز" hint="يظهر في أقسام المنتجات المميزة." defaultChecked={!!p?.featured} /></div>
                </div>
              </Panel>

              <Panel title="التنظيم">
                <div className="grid gap-5">
                  <Field label="التصنيف" name="category_id">
                    <select id="category_id" name="category_id" defaultValue={p?.category_id ?? ''} className={inputClass}>
                      <option value="">بدون تصنيف</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </Field>
                  <Field label="الماركة" name="brand_id">
                    <select id="brand_id" name="brand_id" defaultValue={p?.brand_id ?? ''} className={inputClass}>
                      <option value="">بدون ماركة</option>
                      {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </Field>
                </div>
              </Panel>

              <div className="flex gap-2">
                <SubmitButton className="flex-1">{p ? 'حفظ التغييرات' : 'إضافة المنتج'}</SubmitButton>
                <Link href="/admin/products" className={btn.secondary}>إلغاء</Link>
              </div>
            </aside>
          </div>
        );
      }}
    </ActionForm>
  );
}
