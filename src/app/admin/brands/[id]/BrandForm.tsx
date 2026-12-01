'use client';

import Link from 'next/link';
import { saveBrand } from '@/actions/admin/catalog';
import { ActionForm, ImagePicker, SubmitButton, errProps } from '@/components/admin/client';
import { Field, Panel, Toggle, btn, inputClass, textareaClass } from '@/components/admin/ui';

type Brand = { id: string; name: string; slug: string; description: string | null; logo: string | null; website: string | null; is_active: boolean | null };

export function BrandForm({ brand: b }: { brand: Brand | null }) {
  return (
    <ActionForm action={saveBrand.bind(null, b?.id ?? null)} className="max-w-3xl">
      {(state) => {
        const e = state?.errors ?? {};
        return (
          <div className="space-y-6">
            <Panel>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="اسم الماركة" name="name" error={e.name}>
                  <input id="name" name="name" required defaultValue={b?.name} className={inputClass} {...errProps(state, 'name')} />
                </Field>
                <Field label="الرابط" name="slug" error={e.slug} hint="يُنشأ من الاسم إن تركته فارغاً.">
                  <input id="slug" name="slug" defaultValue={b?.slug ?? ''} className={inputClass} dir="ltr" {...errProps(state, 'slug')} />
                </Field>
                <Field label="الموقع الرسمي" name="website" error={e.website} className="sm:col-span-2">
                  <input id="website" name="website" type="url" defaultValue={b?.website ?? ''} placeholder="https://" className={inputClass} dir="ltr" {...errProps(state, 'website')} />
                </Field>
                <Field label="نبذة" name="description" className="sm:col-span-2">
                  <textarea id="description" name="description" rows={3} defaultValue={b?.description ?? ''} className={textareaClass} />
                </Field>
                <div className="sm:col-span-2">
                  <ImagePicker name="logo" folder="brands" label="الشعار" defaultValue={b?.logo ? [b.logo] : []} hint="يُفضّل شعار بخلفية شفافة أو بيضاء." />
                </div>
                <div className="sm:col-span-2 border-t border-a-rule pt-4">
                  <Toggle name="is_active" label="ظاهرة في المتجر" defaultChecked={b ? !!b.is_active : true} />
                </div>
              </div>
            </Panel>
            <div className="flex gap-2">
              <SubmitButton>{b ? 'حفظ التغييرات' : 'إضافة الماركة'}</SubmitButton>
              <Link href="/admin/brands" className={btn.secondary}>إلغاء</Link>
            </div>
          </div>
        );
      }}
    </ActionForm>
  );
}
