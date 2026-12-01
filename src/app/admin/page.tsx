import Link from 'next/link';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { ORDER_STATUS, STOCK_LOW, count, date, sar } from '@/lib/admin/format';
import { EmptyState, LinkButton, PageHeader, Panel, Pill, StockBar, TD, TH, Table } from '@/components/admin/ui';
import { StockReadout, type ReadoutRow } from '@/components/admin/Readout';

export const metadata = { title: 'نظرة عامة' };

const DAY = 86_400_000;
/** Request time for the 30-day windows (server component, runs once per request). */
const requestTime = () => Date.now();

export default async function AdminDashboard() {
  const { supabase, profile } = await getAdminOrRedirect();
  const now = requestTime();
  const since60 = new Date(now - 60 * DAY).toISOString();

  const [productsRes, categoriesRes, ordersRes, recentRes, customersRes, reviewsRes] = await Promise.all([
    supabase.from('products').select('id, name, stock_quantity, is_active, category_id'),
    supabase.from('categories').select('id, name, slug').order('display_order'),
    supabase.from('orders').select('total, status, created_at').gte('created_at', since60),
    supabase.from('orders').select('id, order_number, total, status, created_at, profiles(full_name, email)').order('created_at', { ascending: false }).limit(6),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'customer'),
    supabase.from('reviews').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);

  const products = productsRes.data ?? [];
  const categories = categoriesRes.data ?? [];
  const orders = (ordersRes.data ?? []).filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');

  // Sales: last 30 days vs the 30 before
  const cut = now - 30 * DAY;
  const cur = orders.filter((o) => new Date(o.created_at).getTime() >= cut);
  const prev = orders.filter((o) => new Date(o.created_at).getTime() < cut);
  const revenue = cur.reduce((s, o) => s + Number(o.total), 0);
  const prevRevenue = prev.reduce((s, o) => s + Number(o.total), 0);
  const avg = cur.length ? revenue / cur.length : 0;

  // Stock readout per category
  const active = products.filter((p) => p.is_active);
  const rows: ReadoutRow[] = categories
    .map((c) => {
      const items = active.filter((p) => p.category_id === c.id);
      const units = items.reduce((s, p) => s + (p.stock_quantity ?? 0), 0);
      return {
        id: c.id,
        name: c.name,
        href: `/admin/products?category=${c.id}`,
        products: items.length,
        avg: items.length ? units / items.length : 0,
        low: items.filter((p) => (p.stock_quantity ?? 0) < STOCK_LOW).length,
      };
    })
    .filter((r) => r.products > 0);

  const lowStock = active
    .filter((p) => (p.stock_quantity ?? 0) < STOCK_LOW)
    .sort((a, b) => (a.stock_quantity ?? 0) - (b.stock_quantity ?? 0))
    .slice(0, 6);

  const pendingOrders = cur.filter((o) => o.status === 'pending').length;
  const pendingReviews = reviewsRes.count ?? 0;
  const firstName = (profile.full_name || '').split(' ')[0];

  const delta = (a: number, b: number) => {
    if (!b) return a ? 'أول مبيعات في هذه الفترة' : 'لا مبيعات بعد';
    const pct = Math.round(((a - b) / b) * 100);
    return `${pct >= 0 ? '+' : ''}${pct.toLocaleString('ar-SA')}٪ عن الـ٣٠ يوماً السابقة`;
  };

  return (
    <>
      <PageHeader
        title={firstName ? `أهلاً ${firstName}` : 'نظرة عامة'}
        description="حالة المخزون والمبيعات في آخر ٣٠ يوماً."
        actions={<LinkButton href="/admin/products/new">إضافة منتج</LinkButton>}
      />

      {/* Readout — the one loud element on the page */}
      <section aria-labelledby="readout-title" className="mb-8 rounded-[10px] border border-a-ink/80 bg-a-sheet">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 pb-3 pt-4">
          <h2 id="readout-title" className="text-lg font-semibold">قراءة المخزون</h2>
          <p className="text-sm text-a-mute">متوسط الوحدات لكل منتج، والنطاق المظلل هو المستوى الصحي، من {STOCK_LOW.toLocaleString('ar-SA')} إلى ١٥٠ وحدة</p>
        </div>
        {rows.length ? (
          <div className="pb-4"><StockReadout rows={rows} /></div>
        ) : (
          <EmptyState title="لا توجد منتجات نشطة بعد" body="أضف منتجات وأسندها لتصنيفات لتظهر قراءة المخزون." action={<LinkButton href="/admin/products/new">إضافة منتج</LinkButton>} />
        )}
      </section>

      {/* Ledger strip */}
      <dl className="mb-8 grid grid-cols-2 border-y border-a-rule md:grid-cols-4">
        {[
          { label: 'المبيعات', value: sar(revenue), note: delta(revenue, prevRevenue) },
          { label: 'الطلبات', value: count(cur.length), note: pendingOrders ? `${count(pendingOrders)} بانتظار التأكيد` : 'لا طلبات معلقة' },
          { label: 'متوسط الطلب', value: sar(avg), note: 'لكل طلب غير ملغي' },
          { label: 'العملاء', value: count(customersRes.count), note: 'حسابات مسجلة' },
        ].map((k, i) => (
          <div key={k.label} className={`px-4 py-4 ${i % 2 ? 'border-r border-a-rule' : ''} ${i > 1 ? 'border-t border-a-rule md:border-t-0' : ''} ${i === 2 ? 'md:border-r' : ''}`}>
            <dt className="text-sm text-a-mute">{k.label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums text-a-ink">{k.value}</dd>
            <dd className="mt-0.5 text-xs text-a-mute">{k.note}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Panel title="أحدث الطلبات" actions={<Link href="/admin/orders" className="text-sm font-medium text-a-leaf-dark hover:underline">كل الطلبات</Link>} flush>
          {recentRes.data?.length ? (
            <Table>
              <thead>
                <tr><TH>الطلب</TH><TH>العميل</TH><TH>التاريخ</TH><TH>الحالة</TH><TH className="text-end">الإجمالي</TH></tr>
              </thead>
              <tbody>
                {recentRes.data.map((o) => {
                  const p = o.profiles as unknown as { full_name: string | null; email: string } | null;
                  const st = ORDER_STATUS[o.status] ?? ORDER_STATUS.pending;
                  return (
                    <tr key={o.id} className="hover:bg-a-paper/60">
                      <TD><Link href={`/admin/orders/${o.id}`} className="font-medium text-a-leaf-dark hover:underline">#{o.order_number}</Link></TD>
                      <TD>{p?.full_name || p?.email || 'زائر'}</TD>
                      <TD className="text-a-mute">{date(o.created_at)}</TD>
                      <TD><Pill tone={st.tone}>{st.label}</Pill></TD>
                      <TD className="text-end font-medium">{sar(o.total)}</TD>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          ) : (
            <EmptyState title="لا توجد طلبات بعد" body="ستظهر هنا طلبات العملاء فور إتمامها من المتجر." />
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="يحتاج انتباهك" flush>
            <ul className="divide-y divide-a-rule">
              <li>
                <Link href="/admin/orders?status=pending" className="flex items-center justify-between px-5 py-3 hover:bg-a-paper/60">
                  <span>طلبات بانتظار التأكيد</span>
                  <span className={`tabular-nums font-semibold ${pendingOrders ? 'text-a-amber' : 'text-a-mute'}`}>{count(pendingOrders)}</span>
                </Link>
              </li>
              <li>
                <Link href="/admin/reviews?status=pending" className="flex items-center justify-between px-5 py-3 hover:bg-a-paper/60">
                  <span>تقييمات بانتظار المراجعة</span>
                  <span className={`tabular-nums font-semibold ${pendingReviews ? 'text-a-amber' : 'text-a-mute'}`}>{count(pendingReviews)}</span>
                </Link>
              </li>
            </ul>
          </Panel>

          <Panel title="مخزون منخفض" actions={<Link href="/admin/products?stock=low" className="text-sm font-medium text-a-leaf-dark hover:underline">عرض الكل</Link>} flush>
            {lowStock.length ? (
              <ul className="divide-y divide-a-rule">
                {lowStock.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/products/${p.id}`} className="block px-5 py-3 hover:bg-a-paper/60">
                      <span className="flex items-center justify-between gap-3">
                        <span className="truncate text-sm">{p.name}</span>
                        <span className={`shrink-0 text-sm font-semibold tabular-nums ${(p.stock_quantity ?? 0) <= 0 ? 'text-a-danger' : 'text-a-amber'}`}>
                          {(p.stock_quantity ?? 0) <= 0 ? 'نفد' : count(p.stock_quantity)}
                        </span>
                      </span>
                      <span className="mt-2 block"><StockBar value={p.stock_quantity ?? 0} compact /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-sm text-a-mute">كل المنتجات النشطة فوق حد التنبيه ({STOCK_LOW.toLocaleString('ar-SA')} وحدات).</p>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
