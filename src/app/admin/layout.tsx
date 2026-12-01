import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import { IBM_Plex_Sans_Arabic } from 'next/font/google';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { AdminShell } from '@/components/admin/Shell';
import { AdminToaster, Flash } from '@/components/admin/client';

const plex = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-admin',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'لوحة التحكم | روح الرشاقة', template: '%s | لوحة التحكم' },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { supabase, user, profile } = await getAdminOrRedirect();

  const [orders, reviews] = await Promise.all([
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('reviews').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);

  return (
    <div className={`${plex.variable} admin-root`}>
      <AdminShell
        admin={{ name: profile.full_name || 'المدير', email: profile.email || user.email || '' }}
        counts={{ pendingOrders: orders.count ?? 0, pendingReviews: reviews.count ?? 0 }}
      >
        {children}
      </AdminShell>
      <AdminToaster />
      <Suspense>
        <Flash />
      </Suspense>
    </div>
  );
}
