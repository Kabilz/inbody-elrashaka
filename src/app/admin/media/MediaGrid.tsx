'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { deleteMedia } from '@/actions/admin/content';
import { ConfirmAction, CopyButton, uploadToMedia } from '@/components/admin/client';
import { EmptyState, btn, cx } from '@/components/admin/ui';

export type MediaItem = { path: string; url: string; folder: string; size: number; created: string; createdAt: string };

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} م.ب` : `${Math.max(1, Math.round(n / 1024))} ك.ب`);

export function MediaGrid({ items, folders, current }: { items: MediaItem[]; folders: Record<string, string>; current: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    let ok = 0;
    for (const f of Array.from(files)) {
      try {
        await uploadToMedia(f, 'library');
        ok++;
      } catch (e) {
        toast.error(`${f.name}: ${e instanceof Error ? e.message : 'تعذر الرفع'}`);
      }
    }
    setBusy(false);
    if (input.current) input.current.value = '';
    if (ok) {
      toast.success(ok > 1 ? `تم رفع ${ok} صور` : 'تم رفع الصورة');
      router.refresh();
    }
  };

  return (
    <>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); upload(e.dataTransfer.files); }}
        className={cx('mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-dashed px-5 py-5 transition-colors', dragging ? 'border-a-leaf bg-a-leaf-tint' : 'border-a-rule-2 bg-a-sheet')}
      >
        <p className="text-sm text-a-ink-2">اسحب الصور وأفلتها هنا، أو اخترها من جهازك. حتى 5 ميجابايت لكل صورة.</p>
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className={btn.primary}>
          {busy ? 'جارٍ الرفع…' : 'رفع صور'}
        </button>
        <input ref={input} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} onChange={(e) => upload(e.target.files)} />
      </div>

      <nav aria-label="المجلدات" className="mb-4 flex gap-1 overflow-x-auto pb-1">
        {[['', 'كل الصور'], ...Object.entries(folders)].map(([k, label]) => (
          <Link key={k || 'all'} href={k ? `/admin/media?folder=${k}` : '/admin/media'} aria-current={current === k ? 'page' : undefined}
            className={cx('whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm', current === k ? 'border-a-ink bg-a-ink text-white' : 'border-a-rule bg-a-sheet text-a-ink-2 hover:border-a-rule-2')}>
            {label}
          </Link>
        ))}
      </nav>

      {items.length ? (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((m) => (
            <li key={m.path} className="overflow-hidden rounded-[10px] border border-a-rule bg-a-sheet">
              <a href={m.url} target="_blank" rel="noopener noreferrer" className="block aspect-square bg-a-paper focus-visible:outline-2 focus-visible:outline-a-leaf">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt="" loading="lazy" className="h-full w-full object-contain" />
              </a>
              <div className="space-y-2 p-3">
                <p className="text-xs text-a-mute">{m.folder}، {kb(m.size)}، {m.created}</p>
                <div className="flex flex-wrap gap-1">
                  <CopyButton text={m.url} />
                  <ConfirmAction
                    action={deleteMedia.bind(null, m.path)}
                    label="حذف"
                    title="حذف الصورة نهائياً؟"
                    body="إن كانت مستخدمة في منتج أو بانر فستظهر مكانها صورة مفقودة. تأكد أولاً أنها غير مستخدمة."
                    confirmLabel="حذف الصورة"
                    onDone={() => router.refresh()}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-[10px] border border-a-rule bg-a-sheet">
          <EmptyState title="لا توجد صور هنا بعد" body="الصور التي ترفعها من نماذج المنتجات والعروض تُحفظ تلقائياً في هذه المكتبة." />
        </div>
      )}
    </>
  );
}
