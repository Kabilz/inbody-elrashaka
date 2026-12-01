import { notFound } from 'next/navigation';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PageHeader } from '@/components/admin/ui';
import { BrandForm } from './BrandForm';

export const metadata = { title: 'ماركة' };

export default async function BrandEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await getAdminOrRedirect();
  const isNew = id === 'new';
  const { data: brand } = isNew ? { data: null } : await supabase.from('brands').select('*').eq('id', id).maybeSingle();
  if (!isNew && !brand) notFound();

  return (
    <>
      <PageHeader title={isNew ? 'إضافة ماركة' : brand!.name} back={{ href: '/admin/brands', label: 'الماركات' }} />
      <BrandForm brand={brand} />
    </>
  );
}
