import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from './CategoryResults';
import styles from '@/app/search/page.module.css';
import { getProductsByCategory, getAllCategories } from '@/services/db';
import { createPublicClient } from '@/lib/storeCache';

// Cached for 1 minute; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 60;

export async function generateStaticParams() {
  const { data } = await createPublicClient().from('categories').select('slug').eq('is_active', true);
  return (data ?? []).map((c) => ({ id: c.slug }));
}

const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id: slug } = await params;
  const categories = await getAllCategories();
  const c = categories.find((x: any) => x.slug === decodeURIComponent(slug));
  if (!c) return { title: 'كل المنتجات' };
  return {
    title: c.seo_title || c.name,
    description: c.seo_description || c.description || `تسوّق ${c.name} من متجر روح الرشاقة.`,
    alternates: { canonical: `/category/${c.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Arabic slugs arrive URL-encoded (%D8%AA…); match against the stored text.
  const categorySlug = safeDecode(id);

  const categories = await getAllCategories();
  const category = categories.find((c: any) => c.slug === categorySlug);
  if (!category) notFound();

  const products = await getProductsByCategory(categorySlug);
  const title = category.name;

  return (
    <>
      <Header />
      <main className={styles.searchPage}>
        <div className="container">
          <CategoryResults products={products} title={title} categorySlug={categorySlug} />
        </div>
      </main>
      <Footer />
    </>
  );
}
