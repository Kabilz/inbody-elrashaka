import Link from 'next/link';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { date } from '@/lib/admin/format';
import { deleteOffer } from '@/actions/admin/sales';
import { ConfirmAction } from '@/components/admin/client';
import { EmptyState, LinkButton, PageHeader, Pill, TD, TH, Table, Thumb, btn, cx } from '@/components/admin/ui';

export const metadata = { title: 'العروض' };

function offerState(o: { is_active: boolean | null; start_date: string | null; end_date: string | null }) {
  const now = Date.now();
  if (!o.is_active) return { label: 'موقوف', tone: 'mute' as const };
  if (o.end_date && new Date(o.end_date).getTime() < now) return { label: 'انتهى', tone: 'mute' as const };
  if (o.start_date && new Date(o.start_date).getTime() > now) return { label: 'مجدول', tone: 'info' as const };
  return { label: 'جارٍ', tone: 'leaf' as const };
}

export default async function OffersPage() {
  const { supabase } = await getAdminOrRedirect();
  const { data: offers, error } = await supabase.from('offers').select('*').order('created_at', { ascending: false });

  return (
    <>
      <PageHeader title="العروض" description="حملات موسمية ببانر ونسبة خصم ومدة محددة." actions={<LinkButton href="/admin/offers/new">إضافة عرض</LinkButton>} />
      <section className="rounded-[10px] border border-a-rule bg-a-sheet">
        {error ? (
          <p role="alert" className="px-5 py-6 text-sm text-a-danger">تعذر تحميل العروض: {error.message}</p>
        ) : offers?.length ? (
          <Table>
            <thead><tr><TH>العرض</TH><TH>الخصم</TH><TH>المدة</TH><TH>الحالة</TH><TH><span className="sr-only">إجراءات</span></TH></tr></thead>
            <tbody>
              {offers.map((o) => {
                const s = offerState(o);
                return (
                  <tr key={o.id} className="hover:bg-a-paper/50">
                    <TD><Link href={`/admin/offers/${o.id}`} className="flex items-center gap-3 font-medium hover:text-a-leaf-dark"><Thumb src={o.banner_image} alt="" />{o.title}</Link></TD>
                    <TD>{o.discount_percentage ? `${Number(o.discount_percentage).toLocaleString('ar-SA')}٪` : <span className="text-a-mute">—</span>}</TD>
                    <TD className="text-sm text-a-mute">{o.start_date || o.end_date ? `${date(o.start_date)} – ${date(o.end_date)}` : 'مفتوح'}</TD>
                    <TD><Pill tone={s.tone}>{s.label}</Pill></TD>
                    <TD>
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/offers/${o.id}`} className={cx(btn.ghost, btn.small)}>تعديل</Link>
                        <ConfirmAction action={deleteOffer.bind(null, o.id)} label="حذف" title={`حذف عرض «${o.title}»؟`} body="سيختفي العرض وبانره من المتجر." confirmLabel="حذف العرض" />
                      </div>
                    </TD>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <EmptyState title="لا توجد عروض" body="أضف عرضاً موسمياً مثل عروض الصيف أو اليوم الوطني." action={<LinkButton href="/admin/offers/new">إضافة عرض</LinkButton>} />
        )}
      </section>
    </>
  );
}
