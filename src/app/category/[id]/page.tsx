import React from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from './CategoryResults';
import styles from '@/app/search/page.module.css';
import { getProductsByCategory, getAllCategories } from '@/services/db';

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: categorySlug } = await params;
  
  const products = await getProductsByCategory(categorySlug);
  const categories = await getAllCategories();
  const category = categories.find((c: any) => c.slug === categorySlug);
  const title = category?.name || 'كل المنتجات';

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
