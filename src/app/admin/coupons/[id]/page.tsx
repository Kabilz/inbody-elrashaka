import { notFound } from 'next/navigation';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PageHeader } from '@/components/admin/ui';
import { CouponForm } from './CouponForm';

export const metadata = { title: 'كوبون' };

export default async function CouponEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await getAdminOrRedirect();
  const isNew = id === 'new';
  const { data: coupon } = isNew ? { data: null } : await supabase.from('coupons').select('*').eq('id', id).maybeSingle();
  if (!isNew && !coupon) notFound();

  return (
    <>
      <PageHeader title={isNew ? 'إنشاء كوبون' : `كوبون ${coupon!.code}`} back={{ href: '/admin/coupons', label: 'الكوبونات' }} />
      <CouponForm coupon={coupon} />
    </>
  );
}
