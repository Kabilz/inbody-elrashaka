import { createCategory } from '@/actions/categories';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NewCategoryPage() {
  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/categories">
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">إضافة تصنيف جديد</h1>
          <p className="text-muted-foreground mt-1">أضف تصنيفاً جديداً للمنتجات</p>
        </div>
      </div>

      <form action={createCategory} className="space-y-6">
        <div className="bg-white rounded-md border p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="md:col-span-2">
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b">معلومات التصنيف</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">اسم التصنيف *</label>
            <input name="name" type="text" required placeholder="مثال: بروتينات، فيتامينات..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">ترتيب العرض</label>
            <input name="display_order" type="number" defaultValue="0"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium">الوصف</label>
            <textarea name="description" rows={3} placeholder="وصف مختصر للتصنيف"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium">رابط صورة التصنيف</label>
            <input name="image" type="url" placeholder="https://... أو /اسم-الصورة.png"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" name="is_active" id="is_active" defaultChecked
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
            <label htmlFor="is_active" className="text-sm font-medium">تصنيف نشط</label>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/admin/categories">إلغاء</Link>
          </Button>
          <Button type="submit" className="bg-green-600 hover:bg-green-700">
            حفظ التصنيف
          </Button>
        </div>
      </form>
    </div>
  );
}
