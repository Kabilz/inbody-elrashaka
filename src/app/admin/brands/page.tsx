import Link from 'next/link';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { count } from '@/lib/admin/format';
import { deleteBrand } from '@/actions/admin/catalog';
import { ConfirmAction } from '@/components/admin/client';
import { EmptyState, LinkButton, PageHeader, Pill, TD, TH, Table, Thumb, btn, cx } from '@/components/admin/ui';

export const metadata = { title: 'الماركات' };

export default async function BrandsPage() {
  const { supabase } = await getAdminOrRedirect();
  const [{ data: brands, error }, { data: products }] = await Promise.all([
    supabase.from('brands').select('*').order('name'),
    supabase.from('products').select('brand_id'),
  ]);
  const counts = new Map<string, number>();
  products?.forEach((p) => p.brand_id && counts.set(p.brand_id, (counts.get(p.brand_id) ?? 0) + 1));

  return (
    <>
      <PageHeader
        title="الماركات"
        description="الشركات المصنعة للمنتجات. تظهر الماركات الظاهرة في صفحة «الماركات التجارية» بالمتجر."
        actions={<LinkButton href="/admin/brands/new">إضافة ماركة</LinkButton>}
      />
      <section className="rounded-[10px] border border-a-rule bg-a-sheet">
        {error ? (
          <p role="alert" className="px-5 py-6 text-sm text-a-danger">تعذر تحميل الماركات: {error.message}</p>
        ) : brands?.length ? (
          <Table>
            <thead><tr><TH>الماركة</TH><TH>الموقع</TH><TH>المنتجات</TH><TH>الحالة</TH><TH><span className="sr-only">إجراءات</span></TH></tr></thead>
            <tbody>
              {brands.map((b) => {
                const n = counts.get(b.id) ?? 0;
                return (
                  <tr key={b.id} className="hover:bg-a-paper/50">
                    <TD>
                      <Link href={`/admin/brands/${b.id}`} className="flex items-center gap-3 font-medium hover:text-a-leaf-dark">
                        <Thumb src={b.logo} alt="" />
                        {b.name}
                      </Link>
                    </TD>
                    <TD>{b.website ? <a href={b.website} target="_blank" rel="noopener noreferrer" className="text-a-mute hover:text-a-leaf-dark hover:underline" dir="ltr">{b.website.replace(/^https?:\/\//, '')}</a> : <span className="text-a-mute">—</span>}</TD>
                    <TD>{count(n)}</TD>
                    <TD>{b.is_active ? <Pill tone="leaf">ظاهرة</Pill> : <Pill tone="mute">مخفية</Pill>}</TD>
                    <TD>
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/brands/${b.id}`} className={cx(btn.ghost, btn.small)}>تعديل</Link>
                        <ConfirmAction
                          action={deleteBrand.bind(null, b.id)}
                          label="حذف"
                          title={`حذف ماركة «${b.name}»؟`}
                          body={n ? `مرتبطة بـ ${count(n)} منتج، وستبقى المنتجات بدون ماركة.` : 'لا توجد منتجات مرتبطة بهذه الماركة.'}
                          confirmLabel="حذف الماركة"
                        />
                      </div>
                    </TD>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <EmptyState title="لا توجد ماركات بعد" body="أضف الماركات لتنظيم المنتجات وعرضها في صفحة الماركات." action={<LinkButton href="/admin/brands/new">إضافة ماركة</LinkButton>} />
        )}
      </section>
    </>
  );
}
