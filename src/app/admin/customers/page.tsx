import Link from 'next/link';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PAGE_SIZE, count, date, sar } from '@/lib/admin/format';
import { EmptyState, FilterBar, PageHeader, Pagination, Pill, TD, TH, Table, btn, cx, inputClass, parsePage } from '@/components/admin/ui';

export const metadata = { title: 'العملاء' };

type SP = Promise<{ q?: string; role?: string; page?: string }>;

export default async function CustomersPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { supabase } = await getAdminOrRedirect();
  const page = parsePage(sp.page);
  const q = (sp.q ?? '').replace(/[%,()]/g, ' ').trim();

  let query = supabase
    .from('profiles')
    .select('id, full_name, email, phone, role, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  // Phones are stored as +9665..., so a search for 05... drops the zero
  const digits = q.replace(/\D/g, '').replace(/^0+/, '');
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%${digits.length >= 3 ? `,phone.ilike.%${digits}%` : ''}`);
  if (sp.role === 'admin' || sp.role === 'customer') query = query.eq('role', sp.role);

  const { data: people, count: total, error } = await query;
  const ids = (people ?? []).map((p) => p.id);
  const { data: orders } = ids.length
    ? await supabase.from('orders').select('user_id, total, status, created_at').in('user_id', ids)
    : { data: [] as { user_id: string; total: number; status: string; created_at: string }[] };

  const stats = new Map<string, { n: number; spent: number; last: string | null }>();
  orders?.forEach((o) => {
    if (!o.user_id) return;
    const s = stats.get(o.user_id) ?? { n: 0, spent: 0, last: null };
    s.n += 1;
    if (o.status !== 'cancelled' && o.status !== 'refunded') s.spent += Number(o.total);
    if (!s.last || o.created_at > s.last) s.last = o.created_at;
    stats.set(o.user_id, s);
  });

  const filtered = Boolean(q || sp.role);

  return (
    <>
      <PageHeader title="العملاء" description={`${count(total)} حساب مسجل${filtered ? ' مطابق للتصفية' : ''}.`} />
      <section className="rounded-[10px] border border-a-rule bg-a-sheet">
        <FilterBar>
          <label className="sr-only" htmlFor="q">بحث</label>
          <input id="q" name="q" defaultValue={sp.q} placeholder="ابحث بالاسم أو البريد أو الجوال" className={cx(inputClass, 'h-9 w-full sm:w-64')} />
          <label className="sr-only" htmlFor="role">نوع الحساب</label>
          <select id="role" name="role" defaultValue={sp.role ?? ''} className={cx(inputClass, 'h-9 w-auto')}>
            <option value="">كل الحسابات</option>
            <option value="customer">العملاء</option>
            <option value="admin">المدراء</option>
          </select>
          {filtered && <Link href="/admin/customers" className={cx(btn.ghost, btn.small)}>مسح التصفية</Link>}
        </FilterBar>

        {error ? (
          <p role="alert" className="px-5 py-6 text-sm text-a-danger">تعذر تحميل العملاء: {error.message}</p>
        ) : people?.length ? (
          <>
            <Table>
              <thead><tr><TH>العميل</TH><TH>تاريخ التسجيل</TH><TH>الطلبات</TH><TH>إجمالي المشتريات</TH><TH>آخر طلب</TH></tr></thead>
              <tbody>
                {people.map((p) => {
                  const s = stats.get(p.id);
                  return (
                    <tr key={p.id} className="hover:bg-a-paper/50">
                      <TD>
                        <Link href={`/admin/customers/${p.id}`} className="block hover:text-a-leaf-dark">
                          <span className="flex items-center gap-2 font-medium">
                            {p.full_name || 'بدون اسم'}
                            {p.role === 'admin' && <Pill tone="info">مدير</Pill>}
                          </span>
                          <span className="block text-xs text-a-mute" dir="ltr">{p.email}</span>
                          {p.phone && <span className="block text-xs text-a-mute" dir="ltr">{p.phone}</span>}
                        </Link>
                      </TD>
                      <TD className="text-a-mute">{date(p.created_at)}</TD>
                      <TD>{count(s?.n)}</TD>
                      <TD className="font-medium">{sar(s?.spent)}</TD>
                      <TD className="text-a-mute">{date(s?.last)}</TD>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            <Pagination page={page} total={total ?? 0} pageSize={PAGE_SIZE} basePath="/admin/customers" params={{ q: sp.q, role: sp.role }} />
          </>
        ) : (
          <EmptyState title={filtered ? 'لا حسابات مطابقة' : 'لا يوجد عملاء بعد'} body={filtered ? 'جرّب اسماً أو بريداً أو رقماً آخر.' : 'يظهر العملاء هنا بعد تسجيلهم في المتجر.'} />
        )}
      </section>
    </>
  );
}
