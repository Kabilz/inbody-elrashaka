import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS, count, date, sar } from '@/lib/admin/format';
import { setOrderStatus } from '@/actions/admin/sales';
import { QuickAction } from '@/components/admin/client';
import { PageHeader, Panel, Pill, TD, TH, Table } from '@/components/admin/ui';
import { OrderUpdateForm } from './OrderUpdateForm';

export const metadata = { title: 'تفاصيل الطلب' };

type Address = { notes?: string; full_name?: string; phone?: string; address_line1?: string; address_line2?: string; city?: string; state?: string; postal_code?: string; country?: string };

const NEXT_STEP: Record<string, { to: string; label: string }> = {
  pending: { to: 'confirmed', label: 'تأكيد الطلب' },
  confirmed: { to: 'processing', label: 'بدء التجهيز' },
  processing: { to: 'shipped', label: 'تم الشحن' },
  shipped: { to: 'delivered', label: 'تم التسليم' },
};

const FLOW = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await getAdminOrRedirect();

  const { data: order } = await supabase
    .from('orders')
    .select('*, profiles(id, full_name, email), coupons(code), order_items(id, product_id, product_name, quantity, price, total)')
    .eq('id', id)
    .maybeSingle();
  if (!order) notFound();

  const prof = order.profiles as { id: string; full_name: string | null; email: string } | null;
  const items = (order.order_items ?? []) as { id: string; product_id: string | null; product_name: string; quantity: number; price: number; total: number }[];
  const ship = (order.shipping_address ?? {}) as Address;
  const st = ORDER_STATUS[order.status] ?? ORDER_STATUS.pending;
  const pay = PAYMENT_STATUS[order.payment_status] ?? PAYMENT_STATUS.pending;
  const next = NEXT_STEP[order.status];
  const stepIndex = FLOW.indexOf(order.status);
  const phone = ship.phone?.replace(/[^\d]/g, '');

  return (
    <>
      <PageHeader
        title={`طلب #${order.order_number}`}
        description={`أُنشئ ${date(order.created_at, true)}`}
        back={{ href: '/admin/orders', label: 'الطلبات' }}
        actions={
          <>
            <Pill tone={st.tone}>{st.label}</Pill>
            <Pill tone={pay.tone}>{pay.label}</Pill>
            {next && <QuickAction action={setOrderStatus.bind(null, order.id, next.to)} variant="primary" className="h-10 px-4 text-sm">{next.label}</QuickAction>}
          </>
        }
      />

      {/* Progress along the fulfilment flow */}
      {stepIndex >= 0 && (
        <ol className="mb-6 grid grid-cols-5 gap-1" aria-label="مراحل الطلب">
          {FLOW.map((s, i) => (
            <li key={s} className="text-center">
              <span className={`block h-1.5 rounded-full ${i <= stepIndex ? 'bg-a-leaf' : 'bg-a-rule'}`} />
              <span className={`mt-1.5 block text-xs ${i === stepIndex ? 'font-semibold text-a-ink' : 'text-a-mute'}`} aria-current={i === stepIndex ? 'step' : undefined}>
                {ORDER_STATUS[s].label}
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="المنتجات" flush>
            <Table>
              <thead><tr><TH>المنتج</TH><TH>الكمية</TH><TH>سعر الوحدة</TH><TH className="text-end">المجموع</TH></tr></thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id}>
                    <TD>{it.product_id ? <Link href={`/admin/products/${it.product_id}`} className="font-medium hover:text-a-leaf-dark hover:underline">{it.product_name}</Link> : <span className="font-medium">{it.product_name}</span>}</TD>
                    <TD>{count(it.quantity)}</TD>
                    <TD>{sar(it.price)}</TD>
                    <TD className="text-end font-medium">{sar(it.total)}</TD>
                  </tr>
                ))}
              </tbody>
            </Table>
            <dl className="ms-auto max-w-xs space-y-1.5 px-5 py-4 text-sm tabular-nums">
              <div className="flex justify-between"><dt className="text-a-mute">المجموع الفرعي</dt><dd>{sar(order.subtotal)}</dd></div>
              {Number(order.discount_total) > 0 && (
                <div className="flex justify-between"><dt className="text-a-mute">الخصم{(order.coupons as { code: string } | null)?.code ? ` (${(order.coupons as { code: string }).code})` : ''}</dt><dd className="text-a-leaf-dark">−{sar(order.discount_total)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-a-mute">الشحن</dt><dd>{Number(order.shipping_total) ? sar(order.shipping_total) : 'مجاني'}</dd></div>
              {Number(order.tax_total) > 0 && <div className="flex justify-between"><dt className="text-a-mute">الضريبة</dt><dd>{sar(order.tax_total)}</dd></div>}
              <div className="flex justify-between border-t border-a-rule pt-2 text-base font-semibold"><dt>الإجمالي</dt><dd>{sar(order.total)}</dd></div>
              <div className="flex justify-between"><dt className="text-a-mute">طريقة الدفع</dt><dd>{PAYMENT_METHOD[order.payment_method] ?? order.payment_method}</dd></div>
            </dl>
          </Panel>

          <Panel title="تحديث الطلب">
            <OrderUpdateForm id={order.id} status={order.status} payment={order.payment_status} notes={order.internal_notes ?? ''} />
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="العميل">
            {prof ? (
              <>
                <Link href={`/admin/customers/${prof.id}`} className="font-medium hover:text-a-leaf-dark hover:underline">{prof.full_name || 'بدون اسم'}</Link>
                <p className="text-sm text-a-mute" dir="ltr">{prof.email}</p>
              </>
            ) : (
              <p className="text-sm text-a-mute">طلب زائر بدون حساب.</p>
            )}
          </Panel>

          <Panel title="عنوان الشحن">
            {ship.address_line1 || ship.city ? (
              <address className="space-y-0.5 text-sm not-italic leading-relaxed">
                {ship.full_name && <p className="font-medium">{ship.full_name}</p>}
                {ship.address_line1 && <p>{ship.address_line1}</p>}
                {ship.address_line2 && <p>{ship.address_line2}</p>}
                <p>{[ship.city, ship.state, ship.postal_code].filter(Boolean).join('، ')}</p>
                {ship.notes && <p className="mt-2 rounded-md bg-a-amber-tint px-3 py-2 text-a-ink-2">ملاحظة العميل: {ship.notes}</p>}
                {ship.phone && (
                  <p className="pt-2">
                    <a href={`tel:${ship.phone}`} className="text-a-leaf-dark hover:underline" dir="ltr">{ship.phone}</a>
                    {phone && <a href={`https://wa.me/${phone.replace(/^0/, '966')}`} target="_blank" rel="noopener noreferrer" className="ms-3 text-a-leaf-dark hover:underline">واتساب</a>}
                  </p>
                )}
              </address>
            ) : (
              <p className="text-sm text-a-mute">لم يُسجَّل عنوان لهذا الطلب.</p>
            )}
          </Panel>
        </aside>
      </div>
    </>
  );
}
