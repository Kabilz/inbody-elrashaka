'use client';

import Link from 'next/link';
import { useState } from 'react';
import { savePost } from '@/actions/admin/content';
import { ActionForm, ImagePicker, SubmitButton, errProps } from '@/components/admin/client';
import { Field, Panel, btn, inputClass, textareaClass } from '@/components/admin/ui';
import { toLocalInput } from '@/lib/admin/format';

type Post = {
  id: string; title: string; slug: string; excerpt: string | null; content: string | null; cover_image: string | null;
  status: string; published_at: string | null; seo_title: string | null; seo_description: string | null;
};

export function PostForm({ post: p }: { post: Post | null }) {
  const [status, setStatus] = useState(p?.status ?? 'draft');
  return (
    <ActionForm action={savePost.bind(null, p?.id ?? null)}>
      {(state) => {
        const e = state?.errors ?? {};
        return (
          <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
            <div className="space-y-6">
              <Panel>
                <div className="grid gap-5">
                  <Field label="العنوان" name="title" error={e.title}>
                    <input id="title" name="title" required defaultValue={p?.title} className={`${inputClass} h-12 text-lg`} {...errProps(state, 'title')} />
                  </Field>
                  <Field label="مقدمة قصيرة" name="excerpt" hint="تظهر في بطاقة المقال بصفحة المدونة.">
                    <textarea id="excerpt" name="excerpt" rows={2} maxLength={300} defaultValue={p?.excerpt ?? ''} className={textareaClass} />
                  </Field>
                  <Field label="نص المقال" name="content" hint="اترك سطراً فارغاً بين الفقرات.">
                    <textarea id="content" name="content" rows={18} defaultValue={p?.content ?? ''} className={`${textareaClass} font-[inherit] text-base leading-8`} />
                  </Field>
                </div>
              </Panel>
              <Panel title="الظهور في محركات البحث">
                <div className="grid gap-5">
                  <Field label="الرابط" name="slug" error={e.slug} hint="يُنشأ من العنوان إن تركته فارغاً.">
                    <input id="slug" name="slug" defaultValue={p?.slug ?? ''} className={inputClass} {...errProps(state, 'slug')} />
                  </Field>
                  <Field label="عنوان الصفحة" name="seo_title">
                    <input id="seo_title" name="seo_title" maxLength={70} defaultValue={p?.seo_title ?? ''} className={inputClass} />
                  </Field>
                  <Field label="وصف الصفحة" name="seo_description">
                    <textarea id="seo_description" name="seo_description" rows={2} maxLength={160} defaultValue={p?.seo_description ?? ''} className={textareaClass} />
                  </Field>
                </div>
              </Panel>
            </div>

            <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
              <Panel title="النشر">
                <div className="grid gap-5">
                  <Field label="الحالة" name="status" error={e.status}>
                    <select id="status" name="status" value={status} onChange={(ev) => setStatus(ev.target.value)} className={inputClass}>
                      <option value="draft">مسودة، غير منشور</option>
                      <option value="published">منشور</option>
                      <option value="scheduled">مجدول</option>
                    </select>
                  </Field>
                  {status !== 'draft' && (
                    <Field label={status === 'scheduled' ? 'موعد النشر' : 'تاريخ النشر'} name="published_at" error={e.published_at} hint={status === 'published' ? 'يُستخدم الوقت الحالي إن تركته فارغاً.' : undefined}>
                      <input id="published_at" name="published_at" type="datetime-local" defaultValue={toLocalInput(p?.published_at)} className={inputClass} dir="ltr" {...errProps(state, 'published_at')} />
                    </Field>
                  )}
                </div>
              </Panel>
              <Panel title="صورة الغلاف">
                <ImagePicker name="cover_image" folder="blog" label="الصورة" defaultValue={p?.cover_image ? [p.cover_image] : []} />
              </Panel>
              <div className="flex gap-2">
                <SubmitButton className="flex-1">{status === 'published' ? 'نشر المقال' : 'حفظ المقال'}</SubmitButton>
                <Link href="/admin/blog" className={btn.secondary}>إلغاء</Link>
              </div>
            </aside>
          </div>
        );
      }}
    </ActionForm>
  );
}
