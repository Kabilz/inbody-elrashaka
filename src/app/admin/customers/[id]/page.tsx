import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { ORDER_STATUS, count, date, sar } from '@/lib/admin/format';
import { setCustomerRole } from '@/actions/admin/sales';
import { ConfirmAction } from '@/components/admin/client';
import { EmptyState, PageHeader, Panel, Pill, TD, TH, Table } from '@/components/admin/ui';

export const metadata = { title: 'عميل' };

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await getAdminOrRedirect();

  const [{ data: person }, { data: orders }, { data: addresses }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', id).maybeSingle(),
    supabase.from('orders').select('id, order_number, total, status, created_at').eq('user_id', id).order('created_at', { ascending: false }),
    supabase.from('customer_addresses').select('*').eq('user_id', id).order('is_default', { ascending: false }),
  ]);
  if (!person) notFound();

  const valid = (orders ?? []).filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
  const spent = valid.reduce((s, o) => s + Number(o.total), 0);
  const isSelf = person.id === user.id;

  return (
    <>
      <PageHeader
        title={person.full_name || 'بدون اسم'}
        description={`عضو منذ ${date(person.created_at)}`}
        back={{ href: '/admin/customers', label: 'العملاء' }}
        actions={
          <>
            {person.role === 'admin' && <Pill tone="info">مدير</Pill>}
            {!isSelf && (
              person.role === 'admin' ? (
                <ConfirmAction action={setCustomerRole.bind(null, person.id, 'customer')} label="إزالة صلاحية المدير" small={false} variant="secondary" title="إزالة صلاحية المدير؟" body="لن يتمكن هذا الحساب من فتح لوحة التحكم بعد الآن." confirmLabel="إزالة الصلاحية" />
              ) : (
                <ConfirmAction action={setCustomerRole.bind(null, person.id, 'admin')} label="جعله مديراً" small={false} variant="secondary" title={`منح ${person.full_name || person.email} صلاحية المدير؟`} body="سيتمكن من الوصول لكل أقسام لوحة التحكم، بما فيها الطلبات وبيانات العملاء وحذف المنتجات." confirmLabel="منح الصلاحية" />
              )
            )}
          </>
        }
      />

      <dl className="mb-6 grid grid-cols-3 border-y border-a-rule">
        {[['الطلبات', count(orders?.length)], ['إجمالي المشتريات', sar(spent)], ['متوسط الطلب', sar(valid.length ? spent / valid.length : 0)]].map(([l, v], i) => (
          <div key={l} className={`px-4 py-4 ${i ? 'border-r border-a-rule' : ''}`}>
            <dt className="text-sm text-a-mute">{l}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Panel title="الطلبات" flush>
          {orders?.length ? (
            <Table>
              <thead><tr><TH>الطلب</TH><TH>التاريخ</TH><TH>الحالة</TH><TH className="text-end">الإجمالي</TH></tr></thead>
              <tbody>
                {orders.map((o) => {
                  const st = ORDER_STATUS[o.status] ?? ORDER_STATUS.pending;
                  return (
                    <tr key={o.id} className="hover:bg-a-paper/50">
                      <TD><Link href={`/admin/orders/${o.id}`} className="font-semibold text-a-leaf-dark hover:underline">#{o.order_number}</Link></TD>
                      <TD className="text-a-mute">{date(o.created_at)}</TD>
                      <TD><Pill tone={st.tone}>{st.label}</Pill></TD>
                      <TD className="text-end font-medium">{sar(o.total)}</TD>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          ) : (
            <EmptyState title="لم يطلب بعد" body="ستظهر طلبات هذا العميل هنا." />
          )}
        </Panel>

        <aside className="space-y-6">
          <Panel title="التواصل">
            <a href={`mailto:${person.email}`} className="text-sm text-a-leaf-dark hover:underline" dir="ltr">{person.email}</a>
            {person.phone && <p className="mt-2 text-sm"><a href={`tel:${person.phone}`} className="text-a-leaf-dark hover:underline" dir="ltr">{person.phone}</a></p>}
            {person.address && <p className="mt-2 text-sm text-a-ink-2">{person.address}</p>}
          </Panel>
          <Panel title="العناوين">
            {addresses?.length ? (
              <ul className="space-y-4 text-sm">
                {addresses.map((a) => (
                  <li key={a.id}>
                    <p className="font-medium">{a.full_name} {a.is_default && <span className="text-xs font-normal text-a-mute">(الافتراضي)</span>}</p>
                    <p className="text-a-ink-2">{a.address_line1}{a.address_line2 ? `، ${a.address_line2}` : ''}</p>
                    <p className="text-a-ink-2">{a.city}</p>
                    <a href={`tel:${a.phone}`} className="text-a-leaf-dark hover:underline" dir="ltr">{a.phone}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-a-mute">لا توجد عناوين محفوظة.</p>
            )}
          </Panel>
        </aside>
      </div>
    </>
  );
}
