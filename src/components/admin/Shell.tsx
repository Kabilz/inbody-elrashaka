'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { createClient } from '@/utils/supabase/client';
import { cx } from './ui';

type Item = { href: string; label: string; icon: ReactNode; badge?: number };

const I = (d: string) => (
  <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export function AdminShell({
  children,
  admin,
  counts,
}: {
  children: ReactNode;
  admin: { name: string; email: string };
  counts: { pendingOrders: number; pendingReviews: number };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const groups: { title: string; items: Item[] }[] = [
    {
      title: 'المتجر',
      items: [
        { href: '/admin', label: 'نظرة عامة', icon: I('M3 12h4l3-8 4 16 3-8h4') },
        { href: '/admin/products', label: 'المنتجات', icon: I('M21 8 12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8') },
        { href: '/admin/categories', label: 'التصنيفات', icon: I('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z') },
        { href: '/admin/brands', label: 'الماركات', icon: I('M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8ZM7.5 7.5h.01') },
      ],
    },
    {
      title: 'المبيعات',
      items: [
        { href: '/admin/orders', label: 'الطلبات', icon: I('M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0'), badge: counts.pendingOrders },
        { href: '/admin/customers', label: 'العملاء', icon: I('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8') },
        { href: '/admin/coupons', label: 'الكوبونات', icon: I('M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2ZM13 5v2M13 17v2M13 11v2') },
        { href: '/admin/offers', label: 'العروض', icon: I('M19 5 5 19M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z') },
        { href: '/admin/reviews', label: 'التقييمات', icon: I('m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z'), badge: counts.pendingReviews },
      ],
    },
    {
      title: 'المحتوى',
      items: [
        { href: '/admin/homepage', label: 'الصفحة الرئيسية', icon: I('m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM9 22V12h6v10') },
        { href: '/admin/blog', label: 'المدونة', icon: I('M4 4h16v16H4zM8 8h8M8 12h8M8 16h5') },
        { href: '/admin/media', label: 'مكتبة الصور', icon: I('M3 3h18v18H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M21 15l-5-5L5 21') },
      ],
    },
    {
      title: 'الحساب',
      items: [
        { href: '/admin/settings', label: 'إعدادات المتجر', icon: I('M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z') },
        { href: '/admin/profile', label: 'حسابي', icon: I('M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8') },
      ],
    },
  ];

  const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(href + '/'));

  const logout = async () => {
    await createClient().auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const nav = (
    <nav aria-label="أقسام لوحة التحكم" className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-5 pt-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" className="h-9 w-9 rounded-md bg-white object-contain p-0.5" />
        <div className="leading-tight">
          <p className="font-semibold text-white">روح الرشاقة</p>
          <p className="text-xs text-[#9FB09A]">لوحة التحكم</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {groups.map((g) => (
          <div key={g.title} className="mt-4 first:mt-0">
            <p className="px-3 pb-1.5 text-xs text-[#7F927B]">{g.title}</p>
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const active = isActive(it.href);
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={cx(
                        'relative flex items-center gap-3 rounded-md px-3 py-2 text-[0.93rem] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A7D380]',
                        active ? 'bg-white/[0.09] font-medium text-white' : 'text-[#C5D2C0] hover:bg-white/[0.05] hover:text-white',
                      )}
                    >
                      {active && <span aria-hidden className="absolute inset-y-1.5 right-0 w-[3px] rounded-full bg-[#A7D380]" />}
                      <span className={active ? 'text-[#A7D380]' : 'text-[#8FA38A]'}>{it.icon}</span>
                      <span className="flex-1">{it.label}</span>
                      {!!it.badge && (
                        <span className="min-w-[1.35rem] rounded-full bg-[#A7D380] px-1.5 text-center text-xs font-semibold tabular-nums text-a-ink" aria-label={`${it.badge} بانتظار الإجراء`}>
                          {it.badge > 99 ? '99+' : it.badge.toLocaleString('ar-SA')}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 px-5 py-4">
        <p className="truncate text-sm font-medium text-white">{admin.name}</p>
        <p className="truncate text-xs text-[#9FB09A]" dir="ltr">{admin.email}</p>
        <div className="mt-3 flex gap-2 text-sm">
          <Link href="/" className="rounded px-2 py-1 text-[#C5D2C0] hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-[#A7D380]" target="_blank">
            عرض المتجر
          </Link>
          <button type="button" onClick={logout} className="rounded px-2 py-1 text-[#E8A39D] hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-[#A7D380]">
            تسجيل الخروج
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-a-paper font-admin text-a-ink" dir="rtl">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-a-ink lg:block">{nav}</aside>

      {/* Mobile drawer */}
      <div className={cx('fixed inset-0 z-50 lg:hidden', open ? 'visible' : 'invisible')} aria-hidden={!open}>
        <div className={cx('absolute inset-0 bg-a-ink/50 transition-opacity motion-reduce:transition-none', open ? 'opacity-100' : 'opacity-0')} onClick={() => setOpen(false)} />
        <aside className={cx('absolute inset-y-0 right-0 w-72 max-w-[85vw] bg-a-ink transition-transform motion-reduce:transition-none', open ? 'translate-x-0' : 'translate-x-full')}>{nav}</aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-a-rule bg-a-sheet px-4 lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-md text-a-ink hover:bg-a-paper focus-visible:outline-2 focus-visible:outline-a-leaf" aria-label="فتح القائمة" aria-expanded={open}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <span className="font-semibold">روح الرشاقة</span>
          <span className="w-10" />
        </div>
        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
