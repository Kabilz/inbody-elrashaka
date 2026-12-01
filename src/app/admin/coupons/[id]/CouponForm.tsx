'use client';

import Link from 'next/link';
import { useState } from 'react';
import { saveCoupon } from '@/actions/admin/sales';
import { ActionForm, SubmitButton, errProps } from '@/components/admin/client';
import { Field, Panel, Toggle, btn, inputClass } from '@/components/admin/ui';
import { toLocalInput } from '@/lib/admin/format';

type Coupon = {
  id: string; code: string; type: string; value: number; minimum_order: number | null; usage_limit: number | null;
  usage_count: number | null; start_date: string | null; end_date: string | null; is_active: boolean | null;
};

export function CouponForm({ coupon: c }: { coupon: Coupon | null }) {
  const [type, setType] = useState(c?.type ?? 'percentage');
  return (
    <ActionForm action={saveCoupon.bind(null, c?.id ?? null)} className="max-w-3xl">
      {(state) => {
        const e = state?.errors ?? {};
        return (
          <div className="space-y-6">
            <Panel title="الخصم">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="رمز الكوبون" name="code" error={e.code} hint="حروف إنجليزية وأرقام، يكتبه العميل كما هو." className="sm:col-span-2">
                  <input id="code" name="code" required defaultValue={c?.code} className={`${inputClass} uppercase tracking-wide`} dir="ltr" autoComplete="off" {...errProps(state, 'code')} />
                </Field>
                <Field label="نوع الخصم" name="type" error={e.type}>
                  <select id="type" name="type" value={type} onChange={(ev) => setType(ev.target.value)} className={inputClass}>
                    <option value="percentage">نسبة مئوية من السلة</option>
                    <option value="fixed">مبلغ ثابت</option>
                    <option value="free_shipping">شحن مجاني</option>
                  </select>
                </Field>
                {type !== 'free_shipping' && (
                  <Field label={type === 'percentage' ? 'النسبة (٪)' : 'المبلغ (ر.س)'} name="value" error={e.value}>
                    <input id="value" name="value" type="number" step="0.01" min="0" max={type === 'percentage' ? 100 : undefined} required defaultValue={c?.value ?? ''} className={inputClass} dir="ltr" {...errProps(state, 'value')} />
                  </Field>
                )}
                <Field label="الحد الأدنى للسلة (ر.س)" name="minimum_order" error={e.minimum_order} hint="اتركه فارغاً لأي مبلغ.">
                  <input id="minimum_order" name="minimum_order" type="number" step="0.01" min="0" defaultValue={c?.minimum_order ?? ''} className={inputClass} dir="ltr" {...errProps(state, 'minimum_order')} />
                </Field>
                <Field label="عدد مرات الاستخدام" name="usage_limit" error={e.usage_limit} hint={c ? `استُخدم ${c.usage_count ?? 0} مرة حتى الآن.` : 'اتركه فارغاً لعدد غير محدود.'}>
                  <input id="usage_limit" name="usage_limit" type="number" step="1" min="1" defaultValue={c?.usage_limit ?? ''} className={inputClass} dir="ltr" {...errProps(state, 'usage_limit')} />
                </Field>
              </div>
            </Panel>

            <Panel title="مدة الصلاحية" description="اترك التاريخين فارغين ليعمل الكوبون دائماً.">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="يبدأ في" name="start_date" error={e.start_date}>
                  <input id="start_date" name="start_date" type="datetime-local" defaultValue={toLocalInput(c?.start_date)} className={inputClass} dir="ltr" {...errProps(state, 'start_date')} />
                </Field>
                <Field label="ينتهي في" name="end_date" error={e.end_date}>
                  <input id="end_date" name="end_date" type="datetime-local" defaultValue={toLocalInput(c?.end_date)} className={inputClass} dir="ltr" {...errProps(state, 'end_date')} />
                </Field>
                <div className="sm:col-span-2 border-t border-a-rule pt-4">
                  <Toggle name="is_active" label="الكوبون مفعّل" hint="أوقفه لتعطيله مؤقتاً دون حذفه." defaultChecked={c ? !!c.is_active : true} />
                </div>
              </div>
            </Panel>

            <div className="flex gap-2">
              <SubmitButton>{c ? 'حفظ التغييرات' : 'إنشاء الكوبون'}</SubmitButton>
              <Link href="/admin/coupons" className={btn.secondary}>إلغاء</Link>
            </div>
          </div>
        );
      }}
    </ActionForm>
  );
}
