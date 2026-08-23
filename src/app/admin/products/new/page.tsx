import { createClient } from '@/utils/supabase/server';
import { createProduct } from '@/actions/products';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from('categories').select('id, name').eq('is_active', true).order('name');
  const { data: brands } = await supabase.from('brands').select('id, name').eq('is_active', true).order('name');

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/products">
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">إضافة منتج جديد</h1>
          <p className="text-muted-foreground mt-1">أضف منتجاً جديداً للمتجر</p>
        </div>
      </div>

      <form action={createProduct} className="space-y-6">
        <div className="bg-white rounded-md border p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Basic Info */}
          <div className="md:col-span-2">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">المعلومات الأساسية</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">اسم المنتج *</label>
            <input name="name" type="text" required placeholder="أدخل اسم المنتج"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">الرابط التعريفي (Slug)</label>
            <input name="slug" type="text" placeholder="سيتم توليده تلقائياً"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium">وصف مختصر</label>
            <input name="short_description" type="text" placeholder="وصف قصير يظهر في قوائم المنتجات"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium">الوصف التفصيلي</label>
            <textarea name="description" rows={4} placeholder="وصف تفصيلي للمنتج..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          {/* Pricing */}
          <div className="md:col-span-2 mt-4">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">السعر والمخزون</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">السعر الأصلي (ر.س) *</label>
            <input name="price" type="number" step="0.01" required placeholder="0.00"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">سعر البيع بعد الخصم (ر.س)</label>
            <input name="sale_price" type="number" step="0.01" placeholder="0.00 - اتركه فارغاً إن لم يكن هناك خصم"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">كمية المخزون</label>
            <input name="stock_quantity" type="number" defaultValue="0"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          {/* Category & Brand */}
          <div className="md:col-span-2 mt-4">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">التصنيف والعلامة التجارية</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">التصنيف</label>
            <select name="category_id"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">-- اختر تصنيف --</option>
              {categories?.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">العلامة التجارية</label>
            <select name="brand_id"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">-- اختر علامة تجارية --</option>
              {brands?.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          {/* Image */}
          <div className="md:col-span-2 mt-4">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">صورة المنتج</h2>
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium">رابط الصورة (URL)</label>
            <input name="image_url" type="url" placeholder="https://... أو /اسم-الصورة.png"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <p className="text-xs text-muted-foreground">يمكنك رفع الصورة من قسم الوسائط ثم نسخ الرابط هنا</p>
          </div>

          {/* Status */}
          <div className="md:col-span-2 mt-4">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">الحالة</h2>
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" name="is_active" id="is_active" defaultChecked
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
            <label htmlFor="is_active" className="text-sm font-medium">منتج نشط (يظهر في الموقع)</label>
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" name="featured" id="featured"
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
            <label htmlFor="featured" className="text-sm font-medium">منتج مميز</label>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/admin/products">إلغاء</Link>
          </Button>
          <Button type="submit" className="bg-green-600 hover:bg-green-700">
            حفظ المنتج
          </Button>
        </div>
      </form>
    </div>
  );
}
