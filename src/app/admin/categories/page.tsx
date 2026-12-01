import Link from 'next/link';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { count } from '@/lib/admin/format';
import { deleteCategory } from '@/actions/admin/catalog';
import { ConfirmAction } from '@/components/admin/client';
import { EmptyState, LinkButton, PageHeader, Pill, TD, TH, Table, Thumb, btn, cx } from '@/components/admin/ui';

export const metadata = { title: 'التصنيفات' };

export default async function CategoriesPage() {
  const { supabase } = await getAdminOrRedirect();
  const [{ data: categories, error }, { data: products }] = await Promise.all([
    supabase.from('categories').select('*').order('display_order').order('name'),
    supabase.from('products').select('category_id'),
  ]);

  const counts = new Map<string, number>();
  products?.forEach((p) => p.category_id && counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1));

  return (
    <>
      <PageHeader
        title="التصنيفات"
        description="ترتيب الأقسام التي يتصفح بها العملاء المتجر. الأقل رقماً في الترتيب يظهر أولاً."
        actions={<LinkButton href="/admin/categories/new">إضافة تصنيف</LinkButton>}
      />
      <section className="rounded-[10px] border border-a-rule bg-a-sheet">
        {error ? (
          <p role="alert" className="px-5 py-6 text-sm text-a-danger">تعذر تحميل التصنيفات: {error.message}</p>
        ) : categories?.length ? (
          <Table>
            <thead>
              <tr><TH className="w-16">الترتيب</TH><TH>التصنيف</TH><TH>الرابط</TH><TH>المنتجات</TH><TH>الحالة</TH><TH><span className="sr-only">إجراءات</span></TH></tr>
            </thead>
            <tbody>
              {categories.map((c) => {
                const n = counts.get(c.id) ?? 0;
                return (
                  <tr key={c.id} className="hover:bg-a-paper/50">
                    <TD className="text-a-mute">{count(c.display_order)}</TD>
                    <TD>
                      <Link href={`/admin/categories/${c.id}`} className="flex items-center gap-3 font-medium hover:text-a-leaf-dark">
                        <Thumb src={c.image} alt="" />
                        {c.name}
                      </Link>
                    </TD>
                    <TD><Link href={`/category/${c.slug}`} target="_blank" className="text-a-mute hover:text-a-leaf-dark hover:underline">/{c.slug}</Link></TD>
                    <TD><Link href={`/admin/products?category=${c.id}`} className="hover:text-a-leaf-dark hover:underline">{count(n)}</Link></TD>
                    <TD>{c.is_active ? <Pill tone="leaf">ظاهر</Pill> : <Pill tone="mute">مخفي</Pill>}</TD>
                    <TD>
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/categories/${c.id}`} className={cx(btn.ghost, btn.small)}>تعديل</Link>
                        <ConfirmAction
                          action={deleteCategory.bind(null, c.id)}
                          label="حذف"
                          title={`حذف تصنيف «${c.name}»؟`}
                          body={n ? `يحتوي على ${count(n)} منتج. ستبقى المنتجات في المتجر لكن بدون تصنيف حتى تنقلها لتصنيف آخر.` : 'التصنيف فارغ، ولن يتأثر أي منتج.'}
                          confirmLabel="حذف التصنيف"
                        />
                      </div>
                    </TD>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <EmptyState title="لا توجد تصنيفات بعد" body="التصنيفات تساعد العملاء على الوصول للمنتجات بسرعة." action={<LinkButton href="/admin/categories/new">إضافة تصنيف</LinkButton>} />
        )}
      </section>
    </>
  );
}
