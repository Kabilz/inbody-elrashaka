import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import InfoPage, { infoStyles as s } from '@/components/layout/InfoPage';
import { getBlogPostBySlug } from '@/services/db';
import styles from '../Blog.module.css';
import { formatDate } from '../formatDate';

// Cached for 10 minutes; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 600;

// Articles are built and cached on their first visit.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(decodeURIComponent(slug));
  if (!post) return { title: 'المدونة' };
  return {
    title: `${post.seo_title || post.title}`,
    description: post.seo_description || post.excerpt || undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.seo_description || post.excerpt || undefined,
      publishedTime: post.published_at || undefined,
      images: post.cover_image ? [{ url: post.cover_image, alt: post.title }] : undefined,
    },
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
