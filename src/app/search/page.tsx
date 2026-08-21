import React, { Suspense } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SearchResults from './SearchResults';
import styles from './page.module.css';

export default function SearchPage() {
  return (
    <>
      <Header />
      <main className={styles.searchPage}>
        <div className="container">
          <Suspense fallback={<div className={styles.loading}>جاري البحث...</div>}>
            <SearchResults />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
