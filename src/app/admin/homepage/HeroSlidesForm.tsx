'use client';

import { useState } from 'react';
import { saveHeroSlides } from '@/actions/admin/content';
import { ActionForm, ImagePicker, SubmitButton } from '@/components/admin/client';
import { Field, Panel, btn, cx, inputClass } from '@/components/admin/ui';

export type Slide = { image: string; title: string; desc: string; link: string };

export function HeroSlidesForm({ initial }: { initial: Slide[] }) {
  const [slides, setSlides] = useState(() => (initial.length ? initial : [{ image: '', title: '', desc: '', link: '/' }]).map((s, i) => ({ ...s, key: `${i}-${s.image}` })));

  const move = (i: number, d: -1 | 1) =>
    setSlides((cur) => {
      const j = i + d;
      if (j < 0 || j >= cur.length) return cur;
      const next = [...cur];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <ActionForm action={saveHeroSlides} className="max-w-4xl">
      {() => (
        <div className="space-y-4">
          {slides.map((s, i) => (
            <Panel
              key={s.key}
              title={`الشريحة ${(i + 1).toLocaleString('ar-SA')}`}
              actions={
                <div className="flex gap-1">
                  <button type="button" className={cx(btn.ghost, btn.small)} onClick={() => move(i, -1)} disabled={i === 0}>تقديم</button>
                  <button type="button" className={cx(btn.ghost, btn.small)} onClick={() => move(i, 1)} disabled={i === slides.length - 1}>تأخير</button>
                  <button type="button" className={cx(btn.dangerGhost, btn.small)} onClick={() => setSlides((c) => c.filter((x) => x.key !== s.key))} disabled={slides.length === 1}>إزالة</button>
                </div>
              }
            >
              <div className="grid gap-5 md:grid-cols-[1fr_1.2fr]">
                <ImagePicker alwaysSubmit name="slide_image" folder="hero" label="الصورة" defaultValue={s.image ? [s.image] : []} hint="عريضة، مثل 1920×700 بكسل." />
                <div className="grid gap-4">
                  <Field label="العنوان" name={`t-${s.key}`}>
                    <input id={`t-${s.key}`} name="slide_title" defaultValue={s.title} className={inputClass} />
                  </Field>
                  <Field label="النص" name={`d-${s.key}`}>
                    <input id={`d-${s.key}`} name="slide_desc" defaultValue={s.desc} className={inputClass} />
                  </Field>
                  <Field label="رابط عند الضغط" name={`l-${s.key}`} hint="صفحة في المتجر مثل /summer-offers أو رابط كامل.">
                    <input id={`l-${s.key}`} name="slide_link" defaultValue={s.link} className={inputClass} dir="ltr" />
                  </Field>
                </div>
              </div>
            </Panel>
          ))}

          <div className="flex flex-wrap gap-2">
            <button type="button" className={btn.secondary} onClick={() => setSlides((c) => [...c, { image: '', title: '', desc: '', link: '/', key: `new-${Date.now()}` }])}>
              إضافة شريحة
            </button>
            <SubmitButton>حفظ الشرائح</SubmitButton>
          </div>
        </div>
      )}
    </ActionForm>
  );
}
