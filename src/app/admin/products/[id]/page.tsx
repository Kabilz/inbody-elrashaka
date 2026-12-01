import { notFound } from 'next/navigation';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { date } from '@/lib/admin/format';
import { deleteProductAndReturn, duplicateProduct } from '@/actions/admin/catalog';
import { ConfirmAction, QuickAction } from '@/components/admin/client';
import { LinkButton, PageHeader } from '@/components/admin/ui';
import { ProductForm, type ProductRow } from '../ProductForm';

export const metadata = { title: 'تعديل منتج' };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await getAdminOrRedirect();

  const [{ data: product }, { data: categories }, { data: brands }] = await Promise.all([
    supabase.from('products').select('*, product_images(url, display_order)').eq('id', id).maybeSingle(),
    supabase.from('categories').select('id, name').order('display_order'),
    supabase.from('brands').select('id, name').order('name'),
  ]);
  if (!product) notFound();

  const images = ((product.product_images ?? []) as { url: string; display_order: number }[])
    .sort((a, b) => a.display_order - b.display_order)
    .map((i) => i.url);

  return (
    <>
      <PageHeader
        title={product.name}
        description={`آخر تعديل ${date(product.updated_at, true)}`}
        back={{ href: '/admin/products', label: 'المنتجات' }}
        actions={
          <>
            <LinkButton href={`/product/${product.id}`} variant="secondary">عرض في المتجر</LinkButton>
            <QuickAction action={duplicateProduct.bind(null, product.id)} variant="secondary" className="h-10 px-4 text-sm">إنشاء نسخة</QuickAction>
            <ConfirmAction
              action={deleteProductAndReturn.bind(null, product.id)}
              label="حذف المنتج"
              small={false}
              title={`حذف «${product.name}»؟`}
              body="سيُحذف المنتج وصوره من المتجر نهائياً. الطلبات السابقة تحتفظ باسمه وسعره."
              confirmLabel="حذف المنتج"
            />
          </>
        }
      />
      <ProductForm product={product as ProductRow} images={images} categories={categories ?? []} brands={brands ?? []} />
    </>
  );
}
