import Link from 'next/link';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { ORDER_STATUS, PAGE_SIZE, PAYMENT_STATUS, count, date, sar } from '@/lib/admin/format';
import { EmptyState, FilterBar, PageHeader, Pagination, Pill, TD, TH, Table, btn, cx, inputClass, parsePage } from '@/components/admin/ui';

export const metadata = { title: 'الطلبات' };

type SP = Promise<{ status?: string; payment?: string; q?: string; page?: string }>;

export default async function OrdersPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { supabase } = await getAdminOrRedirect();
  const page = parsePage(sp.page);

  let query = supabase
    .from('orders')
    .select('id, order_number, total, status, payment_status, created_at, shipping_address, profiles(full_name, email)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (sp.status && sp.status in ORDER_STATUS) query = query.eq('status', sp.status);
  if (sp.payment && sp.payment in PAYMENT_STATUS) query = query.eq('payment_status', sp.payment);
  const num = Number((sp.q ?? '').replace(/[^\d]/g, ''));
  if (num) query = query.eq('order_number', num);

  const [{ data: orders, count: total, error }, statusCounts] = await Promise.all([
    query,
    Promise.all(Object.keys(ORDER_STATUS).map(async (s) => [s, (await supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', s)).count ?? 0] as const)),
  ]);
  const byStatus = Object.fromEntries(statusCounts);
  const filtered = Boolean(sp.status || sp.payment || sp.q);

  return (
    <>
      <PageHeader title="الطلبات" description="تابع الطلبات من التأكيد حتى التسليم." />

      {/* Status tabs */}
      <nav aria-label="تصفية حسب الحالة" className="-mx-1 mb-4 flex gap-1 overflow-x-auto pb-1">
        {[['', 'الكل'], ...Object.entries(ORDER_STATUS).map(([k, v]) => [k, v.label])].map(([k, label]) => {
          const active = (sp.status ?? '') === k;
          return (
            <Link
              key={k || 'all'}
              href={k ? `/admin/orders?status=${k}` : '/admin/orders'}
              aria-current={active ? 'page' : undefined}
              className={cx('whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition-colors', active ? 'border-a-ink bg-a-ink text-white' : 'border-a-rule bg-a-sheet text-a-ink-2 hover:border-a-rule-2')}
            >
              {label}
              {k && <span className={cx('ms-1.5 tabular-nums', active ? 'text-white/70' : 'text-a-mute')}>{count(byStatus[k])}</span>}
            </Link>
          );
        })}
      </nav>

      <section className="rounded-[10px] border border-a-rule bg-a-sheet">
        <FilterBar>
          {sp.status && <input type="hidden" name="status" value={sp.status} />}
          <label className="sr-only" htmlFor="q">رقم الطلب</label>
          <input id="q" name="q" defaultValue={sp.q} inputMode="numeric" placeholder="رقم الطلب، مثل 1001" className={cx(inputClass, 'h-9 w-48')} dir="ltr" />
          <label className="sr-only" htmlFor="payment">الدفع</label>
          <select id="payment" name="payment" defaultValue={sp.payment ?? ''} className={cx(inputClass, 'h-9 w-auto')}>
            <option value="">كل حالات الدفع</option>
            {Object.entries(PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          {filtered && <Link href="/admin/orders" className={cx(btn.ghost, btn.small)}>مسح التصفية</Link>}
        </FilterBar>

        {error ? (
          <p role="alert" className="px-5 py-6 text-sm text-a-danger">تعذر تحميل الطلبات: {error.message}</p>
        ) : orders?.length ? (
          <>
            <Table>
              <thead><tr><TH>الطلب</TH><TH>العميل</TH><TH>المدينة</TH><TH>التاريخ</TH><TH>الحالة</TH><TH>الدفع</TH><TH className="text-end">الإجمالي</TH></tr></thead>
              <tbody>
                {orders.map((o) => {
                  const prof = o.profiles as unknown as { full_name: string | null; email: string } | null;
                  const addr = (o.shipping_address ?? {}) as { full_name?: string; city?: string };
                  const st = ORDER_STATUS[o.status] ?? ORDER_STATUS.pending;
                  const pay = PAYMENT_STATUS[o.payment_status] ?? PAYMENT_STATUS.pending;
                  return (
                    <tr key={o.id} className="hover:bg-a-paper/50">
                      <TD><Link href={`/admin/orders/${o.id}`} className="font-semibold text-a-leaf-dark hover:underline">#{o.order_number}</Link></TD>
                      <TD>{prof?.full_name || addr.full_name || prof?.email || 'زائر'}</TD>
                      <TD className="text-a-ink-2">{addr.city || '—'}</TD>
                      <TD className="whitespace-nowrap text-a-mute">{date(o.created_at, true)}</TD>
                      <TD><Pill tone={st.tone}>{st.label}</Pill></TD>
                      <TD><Pill tone={pay.tone}>{pay.label}</Pill></TD>
                      <TD className="whitespace-nowrap text-end font-medium">{sar(o.total)}</TD>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            <Pagination page={page} total={total ?? 0} pageSize={PAGE_SIZE} basePath="/admin/orders" params={{ status: sp.status, payment: sp.payment, q: sp.q }} />
          </>
        ) : filtered ? (
          <EmptyState title="لا طلبات مطابقة" body="لا توجد طلبات بهذه الحالة أو الرقم." />
        ) : (
          <EmptyState title="لا توجد طلبات بعد" body="ستظهر هنا طلبات العملاء فور إتمامها من المتجر." />
        )}
      </section>
    </>
  );
}
