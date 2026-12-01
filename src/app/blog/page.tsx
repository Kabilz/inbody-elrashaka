import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage, { infoStyles as s } from '@/components/layout/InfoPage';
import { getPublishedBlogPosts } from '@/services/db';
import styles from './Blog.module.css';
import { formatDate } from './formatDate';

// Cached for 10 minutes; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 600;

export const metadata: Metadata = {
  title: 'المدونة',
  description: 'نصائح تغذية ووصفات صحية ومقالات عن التنحيف والرشاقة من خبراء روح الرشاقة.',
  alternates: { canonical: '/blog' },
};

export default async function BlogPage() {
  const posts = await getPublishedBlogPosts();

  return (
    <InfoPage title="المدونة" subtitle="نصائح تغذية، وصفات صحية، ومقالات عن الرشاقة">
      {posts.length === 0 ? (
        <div className={s.empty}>
          <i className="fa-regular fa-newspaper" />
          <p>لا توجد مقالات منشورة حالياً، تابعنا قريباً.</p>
          <Link href="/" className={s.btn}>تصفح المتجر</Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {posts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className={styles.post}>
              <div className={styles.cover}>
                {post.cover_image ? (
                  <img src={post.cover_image} alt={post.title} loading="lazy" />
                ) : (
                  <i className="fa-regular fa-newspaper" />
                )}
              </div>
              <div className={styles.body}>
                <span className={styles.date}>{formatDate(post.published_at || post.created_at)}</span>
                <h2 className={styles.title}>{post.title}</h2>
                {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
                <span className={styles.more}>
                  اقرأ المزيد <i className="fa-solid fa-arrow-left" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </InfoPage>
  );
}
