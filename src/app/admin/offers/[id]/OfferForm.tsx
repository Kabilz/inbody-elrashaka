'use client';

import Link from 'next/link';
import { saveOffer } from '@/actions/admin/sales';
import { ActionForm, ImagePicker, SubmitButton, errProps } from '@/components/admin/client';
import { Field, Panel, Toggle, btn, inputClass, textareaClass } from '@/components/admin/ui';
import { toLocalInput } from '@/lib/admin/format';

type Offer = { id: string; title: string; description: string | null; banner_image: string | null; discount_percentage: number | null; start_date: string | null; end_date: string | null; is_active: boolean | null };

export function OfferForm({ offer: o }: { offer: Offer | null }) {
  return (
    <ActionForm action={saveOffer.bind(null, o?.id ?? null)} className="max-w-3xl">
      {(state) => {
        const e = state?.errors ?? {};
        return (
          <div className="space-y-6">
            <Panel>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="عنوان العرض" name="title" error={e.title} className="sm:col-span-2">
                  <input id="title" name="title" required defaultValue={o?.title} className={inputClass} {...errProps(state, 'title')} />
                </Field>
                <Field label="الوصف" name="description" className="sm:col-span-2">
                  <textarea id="description" name="description" rows={3} defaultValue={o?.description ?? ''} className={textareaClass} />
                </Field>
                <div className="sm:col-span-2">
                  <ImagePicker name="banner_image" folder="offers" label="البانر" defaultValue={o?.banner_image ? [o.banner_image] : []} hint="مقاس عريض، مثل 1600×600 بكسل." />
                </div>
                <Field label="نسبة الخصم (٪)" name="discount_percentage" error={e.discount_percentage} hint="للعرض فقط. طبّق الخصم الفعلي من سعر المنتج أو بكوبون.">
                  <input id="discount_percentage" name="discount_percentage" type="number" step="1" min="1" max="100" defaultValue={o?.discount_percentage ?? ''} className={inputClass} dir="ltr" {...errProps(state, 'discount_percentage')} />
                </Field>
                <span className="hidden sm:block" />
                <Field label="يبدأ في" name="start_date" error={e.start_date}>
                  <input id="start_date" name="start_date" type="datetime-local" defaultValue={toLocalInput(o?.start_date)} className={inputClass} dir="ltr" {...errProps(state, 'start_date')} />
                </Field>
                <Field label="ينتهي في" name="end_date" error={e.end_date}>
                  <input id="end_date" name="end_date" type="datetime-local" defaultValue={toLocalInput(o?.end_date)} className={inputClass} dir="ltr" {...errProps(state, 'end_date')} />
                </Field>
                <div className="sm:col-span-2 border-t border-a-rule pt-4">
                  <Toggle name="is_active" label="العرض مفعّل" defaultChecked={o ? !!o.is_active : true} />
                </div>
              </div>
            </Panel>
            <div className="flex gap-2">
              <SubmitButton>{o ? 'حفظ التغييرات' : 'إضافة العرض'}</SubmitButton>
              <Link href="/admin/offers" className={btn.secondary}>إلغاء</Link>
            </div>
          </div>
        );
      }}
    </ActionForm>
  );
}
