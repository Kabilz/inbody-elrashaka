'use client';

import { createContext, useActionState, useContext, useEffect, useId, useRef, useState, useTransition, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { toast, Toaster } from 'sonner';
import { createClient } from '@/utils/supabase/client';
import type { ActionState } from '@/lib/admin/form';
import { isoToLocalInput, localInputToISO } from '@/lib/datetime';
import { btn, cx } from './ui';

/* ── Toaster ────────────────────────────────────────── */

export function AdminToaster() {
  return (
    <Toaster
      dir="rtl"
      position="bottom-left"
      toastOptions={{
        classNames: {
          toast: 'font-admin !rounded-md !border !border-a-rule !bg-a-sheet !text-a-ink',
          success: '!border-a-leaf/40',
          error: '!border-a-danger/40 !text-a-danger',
        },
      }}
    />
  );
}

/* ── Submit button ──────────────────────────────────── */

const PendingContext = createContext(false);

export function SubmitButton({ children, pendingLabel = 'جارٍ الحفظ…', variant = 'primary', className }: { children: ReactNode; pendingLabel?: string; variant?: keyof typeof btn; className?: string }) {
  const { pending: formPending } = useFormStatus();
  const pending = useContext(PendingContext) || formPending;
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={cx(btn[variant], className)}>
      {pending && <Spinner />}
      {pending ? pendingLabel : children}
    </button>
  );
}

function Spinner() {
  return (
    <svg aria-hidden className="h-4 w-4 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ── Form bound to a server action ──────────────────── */

type FormAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess,
}: {
  action: FormAction;
  children: (state: ActionState) => ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  // Submit through a transition instead of <form action>, so React does not
  // clear the fields after the action runs — a failed save keeps what was typed.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Saving mid-upload would store the old image and lose the new one.
    if (e.currentTarget.querySelector('[data-uploading]')) {
      toast.error('انتظر حتى يكتمل رفع الصورة ثم احفظ');
      return;
    }
    const fd = new FormData(e.currentTarget);
    startTransition(() => formAction(fd));
  };

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      if (state.message) toast.success(state.message);
      if (resetOnSuccess) formRef.current?.reset();
    } else if (state.message && !state.errors) {
      toast.error(state.message);
    }
  }, [state, resetOnSuccess]);

  return (
    <PendingContext.Provider value={pending}>
      <form ref={formRef} onSubmit={onSubmit} className={className} aria-busy={pending}>
        {state && !state.ok && state.errors && (
          <div role="alert" className="mb-5 rounded-md border border-a-danger/30 bg-a-danger-tint px-4 py-3 text-sm text-a-danger">
            {state.message}
          </div>
        )}
        {children(state)}
      </form>
    </PendingContext.Provider>
  );
}

/** Spread onto an input to wire its error state. */
export function errProps(state: ActionState, name: string) {
  const error = state?.errors?.[name];
  return error ? { 'aria-invalid': true as const, 'aria-describedby': `${name}-error` } : {};
}

/* ── Confirmed one-shot action (delete etc.) ────────── */

export function ConfirmAction({
  action,
  label,
  title,
  body,
  confirmLabel,
  variant = 'dangerGhost',
  small = true,
  onDone,
}: {
  action: () => Promise<ActionState>;
  label: ReactNode;
  title: string;
  body?: string;
  confirmLabel: string;
  variant?: keyof typeof btn;
  small?: boolean;
  onDone?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const titleId = useId();

  const run = () =>
    start(async () => {
      try {
        const res = await action();
        if (res?.ok) {
          if (res.message) toast.success(res.message);
          ref.current?.close();
          onDone?.();
        } else toast.error(res?.message ?? 'تعذر تنفيذ العملية');
      } catch (e) {
        // redirect() inside an action surfaces as a thrown NEXT_REDIRECT; let Next handle it
        if (e instanceof Error && e.message.includes('NEXT_REDIRECT')) throw e;
        toast.error(e instanceof Error ? e.message : 'تعذر تنفيذ العملية');
      }
    });

  return (
    <>
      <button type="button" className={cx(btn[variant], small && btn.small)} onClick={() => ref.current?.showModal()}>
        {label}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        className="w-[min(92vw,420px)] rounded-[10px] border border-a-rule bg-a-sheet p-0 text-a-ink shadow-xl backdrop:bg-a-ink/40"
      >
        <div className="p-5">
          <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
          {body && <p className="mt-2 text-sm leading-relaxed text-a-mute">{body}</p>}
        </div>
        <div className="flex justify-start gap-2 border-t border-a-rule bg-a-paper/60 px-5 py-3">
          <button type="button" className={btn.danger} onClick={run} disabled={pending} aria-busy={pending}>
            {pending && <Spinner />}
            {confirmLabel}
          </button>
          <button type="button" className={btn.secondary} onClick={() => ref.current?.close()} disabled={pending}>
            إلغاء
          </button>
        </div>
      </dialog>
    </>
  );
}

/* ── Quick action without confirmation ──────────────── */

export function QuickAction({ action, children, variant = 'secondary', className }: { action: () => Promise<ActionState>; children: ReactNode; variant?: keyof typeof btn; className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-busy={pending}
      className={cx(btn[variant], btn.small, className)}
      onClick={() =>
        start(async () => {
          const res = await action();
          if (res?.ok) { if (res.message) toast.success(res.message); }
          else toast.error(res?.message ?? 'تعذر تنفيذ العملية');
        })
      }
    >
      {pending && <Spinner />}
      {children}
    </button>
  );
}

/* ── Image picker (uploads to the "media" bucket) ───── */

const IMAGE_LINK = /^(https?:\/\/|\/)./;
const MAX_BYTES = 5 * 1024 * 1024;

export async function uploadToMedia(file: File, folder: string) {
  if (!file.type.startsWith('image/')) throw new Error('الملف ليس صورة');
  if (file.size > MAX_BYTES) throw new Error('حجم الصورة أكبر من 5 ميجابايت');
  const supabase = createClient();
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('media').upload(path, file, { cacheControl: '31536000', upsert: false });
  if (error) throw new Error(`تعذر رفع الصورة: ${error.message}`);
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}

export function ImagePicker({
  name,
  defaultValue = [],
  multiple = false,
  folder,
  label,
  hint,
  alwaysSubmit,
}: {
  name: string;
  defaultValue?: string[];
  multiple?: boolean;
  folder: string;
  label: string;
  hint?: string;
  /** Submit an empty value when no image is chosen, so parallel form arrays stay aligned. */
  alwaysSubmit?: boolean;
}) {
  const [urls, setUrls] = useState<string[]>(defaultValue.filter(Boolean));
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const id = useId();

  const add = (list: string[]) => setUrls((cur) => (multiple ? [...cur, ...list] : list.slice(-1)));

  // A link typed or pasted but not yet added with the button still counts when saving.
  const typed = manual.trim();
  const typedOk = IMAGE_LINK.test(typed);
  const submitted = !typedOk ? urls : multiple ? [...new Set([...urls, typed])] : [typed];

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const uploaded: string[] = [];
      for (const f of Array.from(multiple ? files : [files[0]])) uploaded.push(await uploadToMedia(f, folder));
      add(uploaded);
      toast.success(uploaded.length > 1 ? `تم رفع ${uploaded.length} صور` : 'تم رفع الصورة');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'تعذر رفع الصورة');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const move = (i: number, dir: -1 | 1) =>
    setUrls((cur) => {
      const next = [...cur];
      const j = i + dir;
      if (j < 0 || j >= next.length) return cur;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div data-uploading={busy || undefined}>
      <span id={id} className="mb-1.5 block text-sm font-medium text-a-ink-2">{label}</span>
      {submitted.map((u) => (
        <input key={u} type="hidden" name={name} value={u} />
      ))}
      {alwaysSubmit && submitted.length === 0 && <input type="hidden" name={name} value="" />}

      <div className="flex flex-wrap gap-3" aria-labelledby={id}>
        {urls.map((u, i) => (
          <figure key={u} className="group relative h-28 w-28 overflow-hidden rounded-md border border-a-rule bg-a-paper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="h-full w-full object-cover" />
            {multiple && i === 0 && <figcaption className="absolute inset-x-0 bottom-0 bg-a-ink/75 py-0.5 text-center text-[0.7rem] text-white">الصورة الرئيسية</figcaption>}
            <div className="absolute inset-x-1 top-1 flex justify-between opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              <button type="button" onClick={() => setUrls((c) => c.filter((x) => x !== u))} className="grid h-7 w-7 place-items-center rounded bg-white/95 text-a-danger shadow focus-visible:outline-2 focus-visible:outline-a-leaf" aria-label="إزالة الصورة">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
              {multiple && urls.length > 1 && (
                <span className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid h-7 w-7 place-items-center rounded bg-white/95 text-a-ink shadow disabled:opacity-40" aria-label="تقديم الصورة">‹</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === urls.length - 1} className="grid h-7 w-7 place-items-center rounded bg-white/95 text-a-ink shadow disabled:opacity-40" aria-label="تأخير الصورة">›</button>
                </span>
              )}
            </div>
          </figure>
        ))}

        {(multiple || urls.length === 0) && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="grid h-28 w-28 place-items-center rounded-md border border-dashed border-a-rule-2 bg-a-paper text-center text-[0.8rem] text-a-mute transition-colors hover:border-a-leaf hover:text-a-leaf-dark focus-visible:outline-2 focus-visible:outline-a-leaf disabled:opacity-60"
          >
            {busy ? <Spinner /> : (<span><span className="block text-xl leading-none">+</span>{multiple ? 'إضافة صور' : 'رفع صورة'}</span>)}
          </button>
        )}
        {!multiple && urls.length > 0 && (
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={cx(btn.secondary, btn.small, 'self-end')}>
            {busy ? <Spinner /> : 'تغيير الصورة'}
          </button>
        )}
      </div>

      <input ref={fileRef} type="file" accept="image/*" multiple={multiple} className="sr-only" tabIndex={-1} onChange={(e) => onFiles(e.target.files)} />

      <div className="mt-3 flex gap-2">
        <input
          type="url"
          dir="ltr"
          value={manual}
          onChange={(e) => setManual(e.target.value)}
          placeholder="أو الصق رابط صورة https://…"
          className="block h-9 w-full max-w-sm rounded-md border border-a-rule-2 bg-a-sheet px-3 text-sm text-a-ink placeholder:text-a-mute/70 focus:border-a-leaf focus:outline-none focus:ring-2 focus:ring-a-leaf/25"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (typedOk) { add([typed]); setManual(''); }
            }
          }}
        />
        <button
          type="button"
          className={cx(btn.secondary, btn.small, 'h-9')}
          onClick={() => {
            if (typedOk) { add([typed]); setManual(''); }
            else toast.error('أدخل رابطاً يبدأ بـ https:// أو /');
          }}
        >
          إضافة
        </button>
      </div>
      {hint && <p className="mt-1.5 text-[0.82rem] text-a-mute">{hint}</p>}
    </div>
  );
}

/* ── Date & time box that saves the right moment ───── */

/**
 * Shows the date in the admin's own timezone and submits it as a full UTC time
 * (hidden input), so the server never misreads it. See src/lib/datetime.ts.
 */
export function DateTimeField({ name, defaultValue, invalid }: { name: string; defaultValue?: string | null; invalid?: boolean }) {
  const [local, setLocal] = useState(() => isoToLocalInput(defaultValue));
  return (
    <>
      <input
        id={name}
        type="datetime-local"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        className="block h-10 w-full rounded-md border border-a-rule-2 bg-a-sheet px-3 text-[0.95rem] text-a-ink focus:border-a-leaf focus:outline-none focus:ring-2 focus:ring-a-leaf/25 aria-[invalid=true]:border-a-danger"
        dir="ltr"
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${name}-error` : undefined}
        suppressHydrationWarning
      />
      <input type="hidden" name={name} value={localInputToISO(local)} />
    </>
  );
}

/* ── Flash message after a redirect (?flash=…) ─────── */

export function Flash() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const msg = params.get('flash');
  useEffect(() => {
    if (!msg) return;
    toast.success(msg);
    const q = new URLSearchParams(params.toString());
    q.delete('flash');
    router.replace(q.size ? `${pathname}?${q}` : pathname, { scroll: false });
  }, [msg, params, pathname, router]);
  return null;
}

/* ── Copy to clipboard ──────────────────────────────── */

export function CopyButton({ text, label = 'نسخ الرابط' }: { text: string; label?: string }) {
  return (
    <button
      type="button"
      className={cx(btn.secondary, btn.small)}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          toast.success('تم نسخ الرابط');
        } catch {
          toast.error('تعذر النسخ، انسخ الرابط يدوياً');
        }
      }}
    >
      {label}
    </button>
  );
}
