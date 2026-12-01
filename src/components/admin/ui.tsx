import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Tone } from '@/lib/admin/format';
import { STOCK_HIGH, STOCK_LOW } from '@/lib/admin/format';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export { cx };

/* ── Layout ─────────────────────────────────────────── */

export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-a-rule pb-5">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm text-a-mute hover:text-a-leaf-dark focus-visible:outline-2 focus-visible:outline-a-leaf">
            <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
            {back.label}
          </Link>
        )}
        <h1 className="text-[1.75rem] font-semibold leading-tight text-a-ink">{title}</h1>
        {description && <p className="mt-1 max-w-[62ch] text-[0.95rem] text-a-mute">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  className,
  flush,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section className={cx('rounded-[10px] border border-a-rule bg-a-sheet', className)}>
      {(title || actions) && (
        <div className="flex items-start justify-between gap-3 border-b border-a-rule px-5 py-3.5">
          <div>
            {title && <h2 className="text-base font-semibold text-a-ink">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-a-mute">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className={flush ? '' : 'p-5'}>{children}</div>
    </section>
  );
}

/* ── Buttons & links ────────────────────────────────── */

const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-md px-4 h-10 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-a-leaf disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap';

export const btn = {
  primary: cx(btnBase, 'bg-a-leaf text-white hover:bg-a-leaf-dark'),
  secondary: cx(btnBase, 'border border-a-rule-2 bg-a-sheet text-a-ink hover:bg-a-paper'),
  ghost: cx(btnBase, 'text-a-ink-2 hover:bg-a-paper'),
  danger: cx(btnBase, 'bg-a-danger text-white hover:bg-[#8f1e18]'),
  dangerGhost: cx(btnBase, 'text-a-danger hover:bg-a-danger-tint'),
  small: 'h-8 px-3 text-[0.82rem]',
};

export function LinkButton({ href, children, variant = 'primary', className }: { href: string; children: ReactNode; variant?: keyof typeof btn; className?: string }) {
  return (
    <Link href={href} className={cx(btn[variant], className)}>
      {children}
    </Link>
  );
}

/* ── Status pill ────────────────────────────────────── */

const toneClass: Record<Tone, string> = {
  leaf: 'bg-a-leaf-tint text-a-leaf-dark',
  amber: 'bg-a-amber-tint text-a-amber',
  danger: 'bg-a-danger-tint text-a-danger',
  info: 'bg-a-info-tint text-a-info',
  mute: 'bg-a-paper text-a-mute border border-a-rule',
};

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium', toneClass[tone])}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

/* ── Empty state ────────────────────────────────────── */

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <svg aria-hidden width="56" height="28" viewBox="0 0 56 28" className="mb-4 text-a-rule-2">
        <rect x="0" y="10" width="56" height="8" rx="2" fill="currentColor" opacity=".35" />
        <rect x="18" y="10" width="20" height="8" fill="currentColor" opacity=".6" />
        <line x1="0" y1="24" x2="56" y2="24" stroke="currentColor" />
        {[0, 14, 28, 42, 56].map((x) => (
          <line key={x} x1={x} y1="22" x2={x} y2="26" stroke="currentColor" />
        ))}
      </svg>
      <p className="font-semibold text-a-ink">{title}</p>
      {body && <p className="mt-1 max-w-[46ch] text-sm text-a-mute">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ── Tables ─────────────────────────────────────────── */

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="relative overflow-x-auto overflow-y-hidden">
      <table className="w-full border-collapse text-sm tabular-nums">{children}</table>
    </div>
  );
}

export function TH({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th scope="col" className={cx('whitespace-nowrap border-b border-a-rule bg-a-paper/60 px-4 py-2.5 text-start text-xs font-medium text-a-mute', className)}>
      {children}
    </th>
  );
}

export function TD({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cx('border-b border-a-rule px-4 py-3 align-middle text-a-ink', className)}>{children}</td>;
}

/* ── Forms ──────────────────────────────────────────── */

export const inputClass =
  'block w-full rounded-md border border-a-rule-2 bg-a-sheet px-3 h-10 text-[0.95rem] text-a-ink placeholder:text-a-mute/70 focus:border-a-leaf focus:outline-none focus:ring-2 focus:ring-a-leaf/25 aria-[invalid=true]:border-a-danger';

export const textareaClass = cx(inputClass, 'h-auto min-h-[110px] py-2.5 leading-relaxed');

export function Field({
  label,
  name,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  name?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-a-ink-2">
        {label}
      </label>
      {children}
      {error ? (
        <p id={name ? `${name}-error` : undefined} className="mt-1.5 text-[0.82rem] text-a-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[0.82rem] text-a-mute">{hint}</p>
      ) : null}
    </div>
  );
}

export function Toggle({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-1">
      <span>
        <span className="block text-sm font-medium text-a-ink">{label}</span>
        {hint && <span className="block text-[0.82rem] text-a-mute">{hint}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-a-rule-2 transition-colors peer-checked:bg-a-leaf peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-a-leaf" />
        <span className="absolute right-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:-translate-x-5" />
      </span>
    </label>
  );
}

/* ── InBody-style stock bar ─────────────────────────── */

/**
 * Horizontal bar on a 0..max ruler with the "normal" band shaded,
 * echoing the body-composition printouts the clinic hands to clients.
 */
export function StockBar({ value, max = STOCK_HIGH * 1.4, compact = false }: { value: number; max?: number; compact?: boolean }) {
  const pct = (n: number) => `${Math.max(0, Math.min(100, (n / max) * 100))}%`;
  const tone = value <= 0 ? 'bg-a-danger' : value < STOCK_LOW ? 'bg-a-amber' : 'bg-a-ink';
  return (
    <div className={cx('relative w-full', compact ? 'h-2' : 'h-3.5')} role="img" aria-label={`المخزون ${value}`}>
      <div className="absolute inset-0 rounded-sm bg-a-paper" />
      <div className="absolute inset-y-0 bg-a-leaf-tint" style={{ insetInlineStart: pct(STOCK_LOW), width: `calc(${pct(STOCK_HIGH)} - ${pct(STOCK_LOW)})` }} />
      <div className={cx('absolute inset-y-[3px] rounded-[1px]', tone, compact && 'inset-y-[2px]')} style={{ insetInlineStart: 0, width: value > 0 ? pct(value) : '3px' }} />
    </div>
  );
}

/* ── Pagination & filters ───────────────────────────── */

export function Pagination({ page, total, pageSize, basePath, params }: { page: number; total: number; pageSize: number; basePath: string; params: Record<string, string | undefined> }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const href = (p: number) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => v && q.set(k, v));
    q.set('page', String(p));
    return `${basePath}?${q.toString()}`;
  };
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <nav className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-a-mute" aria-label="التنقل بين الصفحات">
      <span className="tabular-nums">{from.toLocaleString('ar-SA')}–{to.toLocaleString('ar-SA')} من {total.toLocaleString('ar-SA')}</span>
      <div className="flex gap-2">
        {page > 1 ? <Link className={cx(btn.secondary, btn.small)} href={href(page - 1)}>السابق</Link> : <span className={cx(btn.secondary, btn.small, 'pointer-events-none opacity-50')}>السابق</span>}
        {page < pages ? <Link className={cx(btn.secondary, btn.small)} href={href(page + 1)}>التالي</Link> : <span className={cx(btn.secondary, btn.small, 'pointer-events-none opacity-50')}>التالي</span>}
      </div>
    </nav>
  );
}

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <form method="get" className="flex flex-wrap items-center gap-2 border-b border-a-rule px-4 py-3">
      {children}
      <button type="submit" className={cx(btn.secondary, btn.small)}>تطبيق</button>
    </form>
  );
}

export function Thumb({ src, alt }: { src?: string | null; alt: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className="h-11 w-11 shrink-0 rounded-md border border-a-rule bg-a-paper object-cover" loading="lazy" />
  ) : (
    <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-dashed border-a-rule-2 bg-a-paper text-a-mute">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-5-5L5 21" /></svg>
    </span>
  );
}

export function parsePage(v?: string) {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : 1;
}
