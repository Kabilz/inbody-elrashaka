'use client';

import { saveSettings } from '@/actions/admin/content';
import { ActionForm, SubmitButton, errProps } from '@/components/admin/client';
import { Field, Panel, inputClass, textareaClass } from '@/components/admin/ui';

export type StoreSettings = {
  name: string; description: string; phone: string; whatsapp: string; email: string;
  instagram: string; snapchat: string; facebook: string; commercial_register: string; vat_number: string;
  shipping_fee: number; free_shipping_over: number;
};

export function SettingsForm({ settings: s }: { settings: Partial<StoreSettings> }) {
  return (
    <ActionForm action={saveSettings} className="max-w-3xl">
      {(state) => {
        const e = state?.errors ?? {};
        const input = (name: keyof StoreSettings, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
          <input id={name} name={name} defaultValue={(s[name] ?? '') as string | number} className={inputClass} {...props} {...errProps(state, name)} />
        );
        return (
          <div className="space-y-6">
            <Panel title="المتجر">
              <div className="grid gap-5">
                <Field label="اسم المتجر" name="name" error={e.name}>{input('name', { required: true })}</Field>
                <Field label="النبذة" name="description" hint="تظهر في أسفل الموقع وفي نتائج محركات البحث.">
                  <textarea id="description" name="description" rows={3} defaultValue={s.description ?? ''} className={textareaClass} />
                </Field>
              </div>
            </Panel>

            <Panel title="التواصل">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="رقم الجوال" name="phone" error={e.phone}>{input('phone', { dir: 'ltr', inputMode: 'tel', placeholder: '05XXXXXXXX' })}</Field>
                <Field label="رقم واتساب" name="whatsapp" error={e.whatsapp} hint="بالصيغة الدولية بدون + أو أصفار، مثل 9665XXXXXXXX.">{input('whatsapp', { dir: 'ltr', inputMode: 'numeric' })}</Field>
                <Field label="البريد الإلكتروني" name="email" error={e.email} className="sm:col-span-2">{input('email', { dir: 'ltr', type: 'email' })}</Field>
                <Field label="إنستغرام" name="instagram" error={e.instagram}>{input('instagram', { dir: 'ltr', placeholder: 'https://instagram.com/…' })}</Field>
                <Field label="سناب شات" name="snapchat" error={e.snapchat}>{input('snapchat', { dir: 'ltr', placeholder: 'https://snapchat.com/add/…' })}</Field>
                <Field label="فيسبوك" name="facebook" error={e.facebook}>{input('facebook', { dir: 'ltr', placeholder: 'https://facebook.com/…' })}</Field>
              </div>
            </Panel>

            <Panel title="البيانات النظامية">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="رقم السجل التجاري" name="commercial_register">{input('commercial_register', { dir: 'ltr', inputMode: 'numeric' })}</Field>
                <Field label="الرقم الضريبي" name="vat_number">{input('vat_number', { dir: 'ltr', inputMode: 'numeric' })}</Field>
              </div>
            </Panel>

            <Panel title="الشحن">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="رسوم الشحن (ر.س)" name="shipping_fee" error={e.shipping_fee}>{input('shipping_fee', { dir: 'ltr', type: 'number', min: 0, step: '0.01' })}</Field>
                <Field label="شحن مجاني للطلبات فوق (ر.س)" name="free_shipping_over" error={e.free_shipping_over} hint="ضع 0 لإيقاف الشحن المجاني.">{input('free_shipping_over', { dir: 'ltr', type: 'number', min: 0, step: '0.01' })}</Field>
              </div>
            </Panel>

            <SubmitButton>حفظ الإعدادات</SubmitButton>
          </div>
        );
      }}
    </ActionForm>
  );
}
