import Link from 'next/link';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { COUPON_TYPE, count, date, sar } from '@/lib/admin/format';
import { deleteCoupon } from '@/actions/admin/sales';
import { ConfirmAction } from '@/components/admin/client';
import { EmptyState, LinkButton, PageHeader, Pill, TD, TH, Table, btn, cx } from '@/components/admin/ui';

export const metadata = { title: 'الكوبونات' };

function couponState(c: { is_active: boolean | null; start_date: string | null; end_date: string | null; usage_limit: number | null; usage_count: number | null }) {
  const now = Date.now();
  if (!c.is_active) return { label: 'موقوف', tone: 'mute' as const };
  if (c.end_date && new Date(c.end_date).getTime() < now) return { label: 'منتهي', tone: 'mute' as const };
  if (c.usage_limit && (c.usage_count ?? 0) >= c.usage_limit) return { label: 'استُنفد', tone: 'amber' as const };
  if (c.start_date && new Date(c.start_date).getTime() > now) return { label: 'مجدول', tone: 'info' as const };
  return { label: 'فعّال', tone: 'leaf' as const };
}

export default async function CouponsPage() {
  const { supabase } = await getAdminOrRedirect();
  const { data: coupons, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });

  return (
    <>
      <PageHeader title="الكوبونات" description="رموز خصم يكتبها العميل في السلة." actions={<LinkButton href="/admin/coupons/new">إنشاء كوبون</LinkButton>} />
      <section className="rounded-[10px] border border-a-rule bg-a-sheet">
        {error ? (
          <p role="alert" className="px-5 py-6 text-sm text-a-danger">تعذر تحميل الكوبونات: {error.message}</p>
        ) : coupons?.length ? (
          <Table>
            <thead><tr><TH>الرمز</TH><TH>الخصم</TH><TH>الحد الأدنى</TH><TH>الاستخدام</TH><TH>الصلاحية</TH><TH>الحالة</TH><TH><span className="sr-only">إجراءات</span></TH></tr></thead>
            <tbody>
              {coupons.map((c) => {
                const s = couponState(c);
                const value = c.type === 'percentage' ? `${Number(c.value).toLocaleString('ar-SA')}٪` : c.type === 'fixed' ? sar(c.value) : 'شحن مجاني';
                return (
                  <tr key={c.id} className="hover:bg-a-paper/50">
                    <TD><Link href={`/admin/coupons/${c.id}`} className="rounded border border-dashed border-a-rule-2 bg-a-paper px-2 py-0.5 font-semibold tracking-wide hover:border-a-leaf" dir="ltr">{c.code}</Link></TD>
                    <TD><span className="font-medium">{value}</span><span className="block text-xs text-a-mute">{COUPON_TYPE[c.type]}</span></TD>
                    <TD>{c.minimum_order ? sar(c.minimum_order) : <span className="text-a-mute">—</span>}</TD>
                    <TD className="tabular-nums">{count(c.usage_count)}{c.usage_limit ? <span className="text-a-mute"> / {count(c.usage_limit)}</span> : ''}</TD>
                    <TD className="text-sm text-a-mute">{c.end_date ? `حتى ${date(c.end_date)}` : 'بلا انتهاء'}</TD>
                    <TD><Pill tone={s.tone}>{s.label}</Pill></TD>
                    <TD>
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/coupons/${c.id}`} className={cx(btn.ghost, btn.small)}>تعديل</Link>
                        <ConfirmAction action={deleteCoupon.bind(null, c.id)} label="حذف" title={`حذف كوبون ${c.code}؟`} body="لن يتمكن العملاء من استخدامه. الطلبات التي استخدمته تبقى كما هي." confirmLabel="حذف الكوبون" />
                      </div>
                    </TD>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <EmptyState title="لا توجد كوبونات" body="أنشئ كوبون خصم لحملة أو لعملاء الاشتراكات." action={<LinkButton href="/admin/coupons/new">إنشاء كوبون</LinkButton>} />
        )}
      </section>
    </>
  );
}
