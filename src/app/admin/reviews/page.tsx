import Link from 'next/link';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PAGE_SIZE, REVIEW_STATUS, count, date } from '@/lib/admin/format';
import { deleteReview, setReviewStatus } from '@/actions/admin/sales';
import { ConfirmAction, QuickAction } from '@/components/admin/client';
import { EmptyState, PageHeader, Pagination, Pill, cx, parsePage } from '@/components/admin/ui';

export const metadata = { title: 'التقييمات' };

type SP = Promise<{ status?: string; page?: string }>;

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${n} من 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" className={i <= n ? 'fill-a-amber text-a-amber' : 'fill-none text-a-rule-2'} stroke="currentColor" strokeWidth="1.5">
          <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z" />
        </svg>
      ))}
    </span>
  );
}

export default async function ReviewsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { supabase } = await getAdminOrRedirect();
  const page = parsePage(sp.page);
  const status = sp.status && sp.status in REVIEW_STATUS ? sp.status : '';

  let query = supabase
    .from('reviews')
    .select('id, rating, title, comment, status, created_at, products(id, name), profiles(full_name, email)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (status) query = query.eq('status', status);

  const [{ data: reviews, count: total, error }, pendingRes] = await Promise.all([
    query,
    supabase.from('reviews').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);

  return (
    <>
      <PageHeader title="التقييمات" description="لا يظهر التقييم في صفحة المنتج إلا بعد نشره." />

      <nav aria-label="تصفية حسب الحالة" className="mb-4 flex gap-1 overflow-x-auto pb-1">
        {[['', 'الكل'], ...Object.entries(REVIEW_STATUS).map(([k, v]) => [k, v.label])].map(([k, label]) => {
          const active = status === k;
          return (
            <Link key={k || 'all'} href={k ? `/admin/reviews?status=${k}` : '/admin/reviews'} aria-current={active ? 'page' : undefined}
              className={cx('whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm', active ? 'border-a-ink bg-a-ink text-white' : 'border-a-rule bg-a-sheet text-a-ink-2 hover:border-a-rule-2')}>
              {label}
              {k === 'pending' && !!pendingRes.count && <span className={cx('ms-1.5 tabular-nums', active ? 'text-white/70' : 'text-a-amber')}>{count(pendingRes.count)}</span>}
            </Link>
          );
        })}
      </nav>

      <section className="rounded-[10px] border border-a-rule bg-a-sheet">
        {error ? (
          <p role="alert" className="px-5 py-6 text-sm text-a-danger">تعذر تحميل التقييمات: {error.message}</p>
        ) : reviews?.length ? (
          <>
            <ul className="divide-y divide-a-rule">
              {reviews.map((r) => {
                const product = r.products as unknown as { id: string; name: string } | null;
                const author = r.profiles as unknown as { full_name: string | null; email: string } | null;
                const st = REVIEW_STATUS[r.status] ?? REVIEW_STATUS.pending;
                return (
                  <li key={r.id} className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_auto]">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Stars n={r.rating} />
                        <Pill tone={st.tone}>{st.label}</Pill>
                        <span className="text-xs text-a-mute">{date(r.created_at)}</span>
                      </div>
                      {r.title && <p className="mt-2 font-medium">{r.title}</p>}
                      {r.comment && <p className="mt-1 max-w-[70ch] text-sm leading-relaxed text-a-ink-2">{r.comment}</p>}
                      <p className="mt-2 text-xs text-a-mute">
                        {author?.full_name || author?.email || 'عميل'} على{' '}
                        {product ? <Link href={`/admin/products/${product.id}`} className="text-a-leaf-dark hover:underline">{product.name}</Link> : 'منتج محذوف'}
                      </p>
                    </div>
                    <div className="flex items-start gap-1 md:justify-end">
                      {r.status !== 'approved' && <QuickAction action={setReviewStatus.bind(null, r.id, 'approved')} variant="primary">نشر</QuickAction>}
                      {r.status !== 'rejected' && <QuickAction action={setReviewStatus.bind(null, r.id, 'rejected')} variant="secondary">رفض</QuickAction>}
                      <ConfirmAction action={deleteReview.bind(null, r.id)} label="حذف" title="حذف التقييم نهائياً؟" body="لاستبعاده من المتجر مع الاحتفاظ به استخدم «رفض» بدلاً من الحذف." confirmLabel="حذف التقييم" />
                    </div>
                  </li>
                );
              })}
            </ul>
            <Pagination page={page} total={total ?? 0} pageSize={PAGE_SIZE} basePath="/admin/reviews" params={{ status }} />
          </>
        ) : (
          <EmptyState title={status === 'pending' ? 'لا تقييمات بانتظار المراجعة' : 'لا توجد تقييمات'} body="تصل التقييمات من العملاء بعد شرائهم من المتجر." />
        )}
      </section>
    </>
  );
}
