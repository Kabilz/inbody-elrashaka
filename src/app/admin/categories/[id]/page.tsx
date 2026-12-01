import { notFound } from 'next/navigation';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PageHeader } from '@/components/admin/ui';
import { CategoryForm } from './CategoryForm';

export const metadata = { title: 'تصنيف' };

export default async function CategoryEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await getAdminOrRedirect();
  const isNew = id === 'new';
  const { data: category } = isNew ? { data: null } : await supabase.from('categories').select('*').eq('id', id).maybeSingle();
  if (!isNew && !category) notFound();

  return (
    <>
      <PageHeader title={isNew ? 'إضافة تصنيف' : category!.name} back={{ href: '/admin/categories', label: 'التصنيفات' }} />
      <CategoryForm category={category} />
    </>
  );
}
