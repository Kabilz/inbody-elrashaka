'use client';

import { changePassword, saveProfile } from '@/actions/admin/content';
import { ActionForm, SubmitButton, errProps } from '@/components/admin/client';
import { Field, Panel, inputClass } from '@/components/admin/ui';

export function ProfileForms({ name, email }: { name: string; email: string }) {
  return (
    <div className="max-w-2xl space-y-6">
      <ActionForm action={saveProfile}>
        {(state) => (
          <Panel title="البيانات الشخصية">
            <div className="grid gap-5">
              <Field label="الاسم" name="full_name" error={state?.errors?.full_name}>
                <input id="full_name" name="full_name" defaultValue={name} required className={inputClass} autoComplete="name" {...errProps(state, 'full_name')} />
              </Field>
              <Field label="البريد الإلكتروني" name="email" hint="البريد هو اسم الدخول ولا يمكن تغييره من هنا.">
                <input id="email" value={email} readOnly className={`${inputClass} bg-a-paper text-a-mute`} dir="ltr" />
              </Field>
              <div><SubmitButton>حفظ البيانات</SubmitButton></div>
            </div>
          </Panel>
        )}
      </ActionForm>

      <ActionForm action={changePassword} resetOnSuccess>
        {(state) => {
          const e = state?.errors ?? {};
          return (
            <Panel title="كلمة المرور" description="استخدم 8 أحرف على الأقل، ولا تستخدمها في مواقع أخرى.">
              <div className="grid gap-5">
                <Field label="كلمة المرور الحالية" name="current_password" error={e.current_password}>
                  <input id="current_password" name="current_password" type="password" required autoComplete="current-password" className={inputClass} dir="ltr" {...errProps(state, 'current_password')} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="كلمة المرور الجديدة" name="new_password" error={e.new_password}>
                    <input id="new_password" name="new_password" type="password" required minLength={8} autoComplete="new-password" className={inputClass} dir="ltr" {...errProps(state, 'new_password')} />
                  </Field>
                  <Field label="تأكيد كلمة المرور" name="confirm_password" error={e.confirm_password}>
                    <input id="confirm_password" name="confirm_password" type="password" required autoComplete="new-password" className={inputClass} dir="ltr" {...errProps(state, 'confirm_password')} />
                  </Field>
                </div>
                <div><SubmitButton pendingLabel="جارٍ التغيير…">تغيير كلمة المرور</SubmitButton></div>
              </div>
            </Panel>
          );
        }}
      </ActionForm>
    </div>
  );
}
