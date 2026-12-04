'use client';

import { saveHomeBanners } from '@/actions/admin/content';
import { ActionForm, ImagePicker, SubmitButton } from '@/components/admin/client';
import { Field, Panel, inputClass } from '@/components/admin/ui';
import { HOME_BANNER_SLOTS, type HomeBanners } from '@/lib/homeBanners';

export function HomeBannersForm({ initial }: { initial: HomeBanners }) {
  return (
    <ActionForm action={saveHomeBanners} className="max-w-4xl">
      {(state) => (
        <div className="space-y-4">
          {HOME_BANNER_SLOTS.map(({ key, label, where }) => {
            const b = initial[key];
            return (
              <Panel key={key} title={label} description={`يظهر ${where}.`}>
                <div className="grid gap-5 md:grid-cols-[1fr_1.2fr]">
                  <div>
                    <ImagePicker alwaysSubmit name={`${key}_image`} folder="banners" label="الصورة" defaultValue={[b.image]} hint="عريضة، مثل 1600×600 بكسل." />
                    {state?.errors?.[`${key}_image`] && <p className="mt-1.5 text-[0.82rem] text-a-danger">{state.errors[`${key}_image`]}</p>}
                  </div>
                  <div className="grid content-start gap-4">
                    <Field
                      label="رابط عند الضغط"
                      name={`${key}_link`}
                      hint="صفحة في المتجر مثل /snacks أو رابط كامل مثل https://instagram.com/..."
                      error={state?.errors?.[`${key}_link`]}
                    >
                      <input id={`${key}_link`} name={`${key}_link`} defaultValue={b.link} className={inputClass} dir="ltr" />
                    </Field>
                    <Field label="وصف الصورة" name={`${key}_alt`} hint="يقرؤه قارئ الشاشة ومحركات البحث.">
                      <input id={`${key}_alt`} name={`${key}_alt`} defaultValue={b.alt} className={inputClass} />
                    </Field>
                  </div>
                </div>
              </Panel>
            );
          })}
          <SubmitButton>حفظ البانرات</SubmitButton>
        </div>
      )}
    </ActionForm>
  );
}
