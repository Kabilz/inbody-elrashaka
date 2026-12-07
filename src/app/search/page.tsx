import React from 'react';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SearchResults from './SearchResults';
import { searchProducts } from '@/services/db';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'البحث',
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw ?? '').trim().slice(0, 100);
  const products = query ? await searchProducts(query) : [];
  return (
    <>
      <Header />
      <main className={styles.searchPage}>
        <div className="container">
          {/* key: a new search starts again from the first results */}
          <SearchResults key={query} query={query} products={products} />
        </div>
      </main>
      <Footer />
    </>
  );
}
