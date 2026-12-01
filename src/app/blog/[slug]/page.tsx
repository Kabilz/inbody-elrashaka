import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import InfoPage, { infoStyles as s } from '@/components/layout/InfoPage';
import { getBlogPostBySlug } from '@/services/db';
import styles from '../Blog.module.css';
import { formatDate } from '../formatDate';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(decodeURIComponent(slug));
  if (!post) return { title: 'المدونة | روح الرشاقة' };
  return {
    title: `${post.seo_title || post.title} | روح الرشاقة`,
    description: post.seo_description || post.excerpt || undefined,
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(decodeURIComponent(slug));
  if (!post) notFound();

  return (
    <InfoPage
      title={post.title}
      subtitle={formatDate(post.published_at || post.created_at)}
      crumbs={[{ label: 'المدونة', href: '/blog' }]}
    >
      <article className={s.card}>
        {post.cover_image && <img src={post.cover_image} alt={post.title} className={styles.articleCover} />}
        <div className={styles.articleBody}>{post.content || post.excerpt}</div>
      </article>
    </InfoPage>
  );
}
