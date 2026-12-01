import Link from 'next/link';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PAGE_SIZE, STOCK_LOW, count, sar } from '@/lib/admin/format';
import { deleteProduct, setProductActive } from '@/actions/admin/catalog';
import { ConfirmAction, QuickAction } from '@/components/admin/client';
import { EmptyState, FilterBar, LinkButton, PageHeader, Pagination, Pill, StockBar, TD, TH, Table, Thumb, btn, cx, inputClass, parsePage } from '@/components/admin/ui';

export const metadata = { title: 'المنتجات' };

type SP = Promise<{ q?: string; category?: string; status?: string; stock?: string; page?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { supabase } = await getAdminOrRedirect();
  const page = parsePage(sp.page);
  const q = (sp.q ?? '').replace(/[%,()]/g, ' ').trim();

  let query = supabase
    .from('products')
    .select('id, name, sku, price, sale_price, stock_quantity, is_active, featured, categories(name), product_images(url, display_order)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (q) query = query.or(`name.ilike.%${q}%,sku.ilike.%${q}%`);
  if (sp.category === 'none') query = query.is('category_id', null);
  else if (sp.category) query = query.eq('category_id', sp.category);
  if (sp.status === 'active') query = query.eq('is_active', true);
  if (sp.status === 'hidden') query = query.eq('is_active', false);
  if (sp.stock === 'low') query = query.lt('stock_quantity', STOCK_LOW);
  if (sp.stock === 'out') query = query.lte('stock_quantity', 0);

  const [{ data: products, count: total, error }, { data: categories }] = await Promise.all([
    query,
    supabase.from('categories').select('id, name').order('display_order'),
  ]);

  const filtered = Boolean(q || sp.category || sp.status || sp.stock);

  return (
    <>
      <PageHeader
        title="المنتجات"
        description={`${count(total)} منتج في المتجر${filtered ? ' مطابق للتصفية' : ''}.`}
        actions={<LinkButton href="/admin/products/new">إضافة منتج</LinkButton>}
      />

      <section className="rounded-[10px] border border-a-rule bg-a-sheet">
        <FilterBar>
          <label className="sr-only" htmlFor="q">بحث</label>
          <input id="q" name="q" defaultValue={sp.q} placeholder="ابحث بالاسم أو رمز المنتج" className={cx(inputClass, 'h-9 w-full sm:w-64')} />
          <label className="sr-only" htmlFor="category">التصنيف</label>
          <select id="category" name="category" defaultValue={sp.category ?? ''} className={cx(inputClass, 'h-9 w-auto')}>
            <option value="">كل التصنيفات</option>
            {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value="none">بدون تصنيف</option>
          </select>
          <label className="sr-only" htmlFor="status">الظهور</label>
          <select id="status" name="status" defaultValue={sp.status ?? ''} className={cx(inputClass, 'h-9 w-auto')}>
            <option value="">الظاهر والمخفي</option>
            <option value="active">ظاهر في المتجر</option>
            <option value="hidden">مخفي</option>
          </select>
          <label className="sr-only" htmlFor="stock">المخزون</label>
          <select id="stock" name="stock" defaultValue={sp.stock ?? ''} className={cx(inputClass, 'h-9 w-auto')}>
            <option value="">كل مستويات المخزون</option>
            <option value="low">أقل من {STOCK_LOW.toLocaleString('ar-SA')}</option>
            <option value="out">نفد من المخزون</option>
          </select>
          {filtered && <Link href="/admin/products" className={cx(btn.ghost, btn.small)}>مسح التصفية</Link>}
        </FilterBar>

        {error ? (
          <p role="alert" className="px-5 py-6 text-sm text-a-danger">تعذر تحميل المنتجات: {error.message}</p>
        ) : products?.length ? (
          <>
            <Table>
              <thead>
                <tr>
                  <TH>المنتج</TH>
                  <TH>التصنيف</TH>
                  <TH>السعر</TH>
                  <TH className="w-44">المخزون</TH>
                  <TH>الحالة</TH>
                  <TH><span className="sr-only">إجراءات</span></TH>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const img = [...((p.product_images as { url: string; display_order: number }[]) ?? [])].sort((a, b) => a.display_order - b.display_order)[0]?.url;
                  const cat = (p.categories as unknown as { name: string } | null)?.name;
                  const qty = p.stock_quantity ?? 0;
                  return (
                    <tr key={p.id} className="hover:bg-a-paper/50">
                      <TD>
                        <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-a-leaf">
                          <Thumb src={img} alt="" />
                          <span className="min-w-0">
                            <span className="block max-w-[28ch] truncate font-medium hover:text-a-leaf-dark">{p.name}</span>
                            <span className="block text-xs text-a-mute" dir="ltr">{p.sku || ' '}</span>
                          </span>
                        </Link>
                      </TD>
                      <TD className="text-a-ink-2">{cat ?? <span className="text-a-mute">—</span>}</TD>
                      <TD className="whitespace-nowrap">
                        {p.sale_price ? (
                          <>
                            <span className="font-medium">{sar(p.sale_price)}</span>
                            <s className="ms-2 text-xs text-a-mute">{sar(p.price)}</s>
                          </>
                        ) : (
                          <span className="font-medium">{sar(p.price)}</span>
                        )}
                      </TD>
                      <TD>
                        <div className="flex items-center gap-3">
                          <span className={cx('w-10 shrink-0 text-end font-medium', qty <= 0 ? 'text-a-danger' : qty < STOCK_LOW ? 'text-a-amber' : '')}>{count(qty)}</span>
                          <StockBar value={qty} compact />
                        </div>
                      </TD>
                      <TD>
                        <div className="flex flex-wrap gap-1.5">
                          {p.is_active ? <Pill tone="leaf">ظاهر</Pill> : <Pill tone="mute">مخفي</Pill>}
                          {p.featured && <Pill tone="info">مميز</Pill>}
                        </div>
                      </TD>
                      <TD>
                        <div className="flex justify-end gap-1">
                          <Link href={`/admin/products/${p.id}`} className={cx(btn.ghost, btn.small)}>تعديل</Link>
                          <QuickAction action={setProductActive.bind(null, p.id, !p.is_active)} variant="ghost">
                            {p.is_active ? 'إخفاء' : 'إظهار'}
                          </QuickAction>
                          <ConfirmAction
                            action={deleteProduct.bind(null, p.id)}
                            label="حذف"
                            title={`حذف «${p.name}»؟`}
                            body="سيُحذف المنتج وصوره من المتجر نهائياً. الطلبات السابقة تحتفظ باسمه وسعره. لإيقاف البيع مؤقتاً استخدم «إخفاء» بدلاً من الحذف."
                            confirmLabel="حذف المنتج"
                          />
                        </div>
                      </TD>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            <Pagination page={page} total={total ?? 0} pageSize={PAGE_SIZE} basePath="/admin/products" params={{ q: sp.q, category: sp.category, status: sp.status, stock: sp.stock }} />
          </>
        ) : filtered ? (
          <EmptyState title="لا منتجات مطابقة" body="جرّب كلمة بحث أخرى أو امسح التصفية." action={<LinkButton href="/admin/products" variant="secondary">مسح التصفية</LinkButton>} />
        ) : (
          <EmptyState title="لا توجد منتجات بعد" body="أضف أول منتج ليظهر في المتجر." action={<LinkButton href="/admin/products/new">إضافة منتج</LinkButton>} />
        )}
      </section>
    </>
  );
}
