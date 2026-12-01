import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PageHeader } from '@/components/admin/ui';
import { ProductForm } from '../ProductForm';

export const metadata = { title: 'إضافة منتج' };

export default async function NewProductPage() {
  const { supabase } = await getAdminOrRedirect();
  const [{ data: categories }, { data: brands }] = await Promise.all([
    supabase.from('categories').select('id, name').order('display_order'),
    supabase.from('brands').select('id, name').order('name'),
  ]);

  return (
    <>
      <PageHeader title="إضافة منتج" back={{ href: '/admin/products', label: 'المنتجات' }} />
      <ProductForm categories={categories ?? []} brands={brands ?? []} />
    </>
  );
}
