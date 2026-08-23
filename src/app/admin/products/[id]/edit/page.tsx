import { createClient } from '@/utils/supabase/server';
import { updateProduct } from '@/actions/products';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  
  const { data: product } = await supabase
    .from('products')
    .select('*, product_images(url)')
    .eq('id', id)
    .single();

  if (!product) notFound();

  const { data: categories } = await supabase.from('categories').select('id, name').eq('is_active', true).order('name');
  const { data: brands } = await supabase.from('brands').select('id, name').eq('is_active', true).order('name');

  const firstImage = product.product_images?.[0]?.url || '';

  const updateProductWithId = updateProduct.bind(null, id);

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/products">
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">تعديل المنتج</h1>
          <p className="text-muted-foreground mt-1">{product.name}</p>
        </div>
      </div>

      <form action={updateProductWithId} className="space-y-6">
        <div className="bg-white rounded-md border p-6 grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="md:col-span-2">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">المعلومات الأساسية</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">اسم المنتج *</label>
            <input name="name" type="text" required defaultValue={product.name}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">الرابط التعريفي (Slug)</label>
            <input name="slug" type="text" defaultValue={product.slug}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium">وصف مختصر</label>
            <input name="short_description" type="text" defaultValue={product.short_description || ''}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium">الوصف التفصيلي</label>
            <textarea name="description" rows={4} defaultValue={product.description || ''}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="md:col-span-2 mt-4">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">السعر والمخزون</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">السعر الأصلي (ر.س) *</label>
            <input name="price" type="number" step="0.01" required defaultValue={product.price}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">سعر البيع بعد الخصم (ر.س)</label>
            <input name="sale_price" type="number" step="0.01" defaultValue={product.sale_price || ''}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">كمية المخزون</label>
            <input name="stock_quantity" type="number" defaultValue={product.stock_quantity}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="md:col-span-2 mt-4">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">التصنيف والعلامة التجارية</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">التصنيف</label>
            <select name="category_id" defaultValue={product.category_id || ''}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">-- اختر تصنيف --</option>
              {categories?.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">العلامة التجارية</label>
            <select name="brand_id" defaultValue={product.brand_id || ''}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">-- اختر علامة تجارية --</option>
              {brands?.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 mt-4">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">صورة المنتج</h2>
          </div>

          <div className="md:col-span-2 space-y-2">
            {firstImage && (
              <div className="mb-3">
                <p className="text-sm font-medium mb-2">الصورة الحالية:</p>
                <img src={firstImage} alt="Current" className="h-32 w-32 object-contain border rounded-md" />
              </div>
            )}
            <label className="text-sm font-medium">رابط صورة جديدة (URL)</label>
            <input name="image_url" type="url" placeholder="اتركه فارغاً للحفاظ على الصورة الحالية"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="md:col-span-2 mt-4">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">الحالة</h2>
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" name="is_active" id="is_active" defaultChecked={product.is_active}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
            <label htmlFor="is_active" className="text-sm font-medium">منتج نشط (يظهر في الموقع)</label>
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" name="featured" id="featured" defaultChecked={product.featured}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
            <label htmlFor="featured" className="text-sm font-medium">منتج مميز</label>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/admin/products">إلغاء</Link>
          </Button>
          <Button type="submit" className="bg-green-600 hover:bg-green-700">
            حفظ التعديلات
          </Button>
        </div>
      </form>
    </div>
  );
}
