import Link from 'next/link';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { POST_STATUS, date } from '@/lib/admin/format';
import { deletePost } from '@/actions/admin/content';
import { ConfirmAction } from '@/components/admin/client';
import { EmptyState, LinkButton, PageHeader, Pill, TD, TH, Table, Thumb, btn, cx } from '@/components/admin/ui';

export const metadata = { title: 'المدونة' };

export default async function BlogAdminPage() {
  const { supabase } = await getAdminOrRedirect();
  const { data: posts, error } = await supabase
    .from('blog_posts')
    .select('id, title, slug, status, published_at, updated_at, cover_image')
    .order('updated_at', { ascending: false });

  return (
    <>
      <PageHeader title="المدونة" description="مقالات التغذية والوصفات التي تظهر في صفحة المدونة." actions={<LinkButton href="/admin/blog/new">كتابة مقال</LinkButton>} />
      <section className="rounded-[10px] border border-a-rule bg-a-sheet">
        {error ? (
          <p role="alert" className="px-5 py-6 text-sm text-a-danger">تعذر تحميل المقالات: {error.message}</p>
        ) : posts?.length ? (
          <Table>
            <thead><tr><TH>المقال</TH><TH>الحالة</TH><TH>تاريخ النشر</TH><TH>آخر تعديل</TH><TH><span className="sr-only">إجراءات</span></TH></tr></thead>
            <tbody>
              {posts.map((p) => {
                const st = POST_STATUS[p.status] ?? POST_STATUS.draft;
                const live = p.status === 'published';
                return (
                  <tr key={p.id} className="hover:bg-a-paper/50">
                    <TD><Link href={`/admin/blog/${p.id}`} className="flex items-center gap-3 font-medium hover:text-a-leaf-dark"><Thumb src={p.cover_image} alt="" /><span className="max-w-[40ch]">{p.title}</span></Link></TD>
                    <TD><Pill tone={st.tone}>{st.label}</Pill></TD>
                    <TD className="text-a-mute">{date(p.published_at)}</TD>
                    <TD className="text-a-mute">{date(p.updated_at)}</TD>
                    <TD>
                      <div className="flex justify-end gap-1">
                        {live && <Link href={`/blog/${p.slug}`} target="_blank" className={cx(btn.ghost, btn.small)}>عرض</Link>}
                        <Link href={`/admin/blog/${p.id}`} className={cx(btn.ghost, btn.small)}>تعديل</Link>
                        <ConfirmAction action={deletePost.bind(null, p.id)} label="حذف" title={`حذف «${p.title}»؟`} body="سيُحذف المقال نهائياً. لإخفائه فقط غيّر حالته إلى مسودة." confirmLabel="حذف المقال" />
                      </div>
                    </TD>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <EmptyState title="لا توجد مقالات بعد" body="المقالات المفيدة تجلب زواراً من محركات البحث وتبني ثقة العملاء." action={<LinkButton href="/admin/blog/new">كتابة مقال</LinkButton>} />
        )}
      </section>
    </>
  );
}
