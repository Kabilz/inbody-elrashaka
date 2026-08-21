import React from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from './CategoryResults';
import styles from '@/app/search/page.module.css';

export default function CategoryPage({ params }: { params: { id: string } }) {
  return (
    <>
      <Header />
      <main className={styles.searchPage}>
        <div className="container">
          <CategoryResults categoryId={params.id} />
        </div>
      </main>
      <Footer />
    </>
  );
}
