import { notFound } from 'next/navigation';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PageHeader } from '@/components/admin/ui';
import { OfferForm } from './OfferForm';

export const metadata = { title: 'عرض' };

export default async function OfferEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await getAdminOrRedirect();
  const isNew = id === 'new';
  const { data: offer } = isNew ? { data: null } : await supabase.from('offers').select('*').eq('id', id).maybeSingle();
  if (!isNew && !offer) notFound();

  return (
    <>
      <PageHeader title={isNew ? 'إضافة عرض' : offer!.title} back={{ href: '/admin/offers', label: 'العروض' }} />
      <OfferForm offer={offer} />
    </>
  );
}
