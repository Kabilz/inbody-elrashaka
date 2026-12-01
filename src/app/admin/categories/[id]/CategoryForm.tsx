'use client';

import Link from 'next/link';
import { saveCategory } from '@/actions/admin/catalog';
import { ActionForm, ImagePicker, SubmitButton, errProps } from '@/components/admin/client';
import { Field, Panel, Toggle, btn, inputClass, textareaClass } from '@/components/admin/ui';

type Category = {
  id: string; name: string; slug: string; description: string | null; image: string | null;
  display_order: number | null; is_active: boolean | null; seo_title: string | null; seo_description: string | null;
};

export function CategoryForm({ category: c }: { category: Category | null }) {
  return (
    <ActionForm action={saveCategory.bind(null, c?.id ?? null)} className="max-w-3xl">
      {(state) => {
        const e = state?.errors ?? {};
        return (
          <div className="space-y-6">
            <Panel>
              <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
                <Field label="اسم التصنيف" name="name" error={e.name}>
                  <input id="name" name="name" required defaultValue={c?.name} className={inputClass} {...errProps(state, 'name')} />
                </Field>
                <Field label="الترتيب" name="display_order" error={e.display_order}>
                  <input id="display_order" name="display_order" type="number" step="1" defaultValue={c?.display_order ?? 0} className={inputClass} dir="ltr" {...errProps(state, 'display_order')} />
                </Field>
                <Field label="الرابط" name="slug" error={e.slug} hint="يظهر في عنوان الصفحة، مثل /category/detox. يُنشأ من الاسم إن تركته فارغاً." className="sm:col-span-2">
                  <input id="slug" name="slug" defaultValue={c?.slug ?? ''} className={inputClass} dir="ltr" {...errProps(state, 'slug')} />
                </Field>
                <Field label="الوصف" name="description" className="sm:col-span-2">
                  <textarea id="description" name="description" rows={3} defaultValue={c?.description ?? ''} className={textareaClass} />
                </Field>
                <div className="sm:col-span-2">
                  <ImagePicker name="image" folder="categories" label="صورة التصنيف" defaultValue={c?.image ? [c.image] : []} />
                </div>
                <div className="sm:col-span-2 border-t border-a-rule pt-4">
                  <Toggle name="is_active" label="ظاهر في المتجر" defaultChecked={c ? !!c.is_active : true} />
                </div>
              </div>
            </Panel>

            <Panel title="الظهور في محركات البحث">
              <div className="grid gap-5">
                <Field label="عنوان الصفحة" name="seo_title">
                  <input id="seo_title" name="seo_title" maxLength={70} defaultValue={c?.seo_title ?? ''} className={inputClass} />
                </Field>
                <Field label="وصف الصفحة" name="seo_description">
                  <textarea id="seo_description" name="seo_description" rows={2} maxLength={160} defaultValue={c?.seo_description ?? ''} className={textareaClass} />
                </Field>
              </div>
            </Panel>

            <div className="flex gap-2">
              <SubmitButton>{c ? 'حفظ التغييرات' : 'إضافة التصنيف'}</SubmitButton>
              <Link href="/admin/categories" className={btn.secondary}>إلغاء</Link>
            </div>
          </div>
        );
      }}
    </ActionForm>
  );
}
