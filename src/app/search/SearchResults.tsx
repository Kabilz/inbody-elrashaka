'use client';

import React, { useState } from 'react';
import ProductCard from '@/components/ui/ProductCard';
import type { searchProducts } from '@/services/db';
import styles from './page.module.css';
import Link from 'next/link';

/** Products found in the store's database (see searchProducts). */
export default function SearchResults({ query, products: results }: { query: string; products: Awaited<ReturnType<typeof searchProducts>> }) {
  const [displayedCount, setDisplayedCount] = useState(12);
  
  const handleLoadMore = () => {
    setDisplayedCount(prev => prev + 12);
  };

  const paginatedResults = results.slice(0, displayedCount);
  const hasMore = displayedCount < results.length;

  return (
    <div>
      <div className={styles.header}>
        <div className={styles.breadcrumb}>
          <Link href="/">الرئيسية</Link> &lt; البحث عن ({query})
        </div>
        <h1 className={styles.title}>البحث عن ({query}) - {results.length.toLocaleString('ar-EG')} منتج</h1>
      </div>

      {results.length > 0 ? (
        <>
          <div className={styles.grid}>
            {paginatedResults.map((product) => (
              <ProductCard key={product.id} {...product} id={product.id.toString()} />
            ))}
          </div>
          
          {hasMore && (
            <button className={styles.loadMoreBtn} onClick={handleLoadMore}>
              تحميل المزيد
            </button>
          )}
        </>
      ) : (
        <div className={styles.emptyState}>
          <i className="fa-solid fa-magnifying-glass"></i>
          <h2>لم نجد أي منتجات تطابق بحثك</h2>
          <p>تأكد من كتابة الكلمة بشكل صحيح أو جرب كلمات مختلفة</p>
          <Link href="/" className={styles.backBtn}>العودة للرئيسية</Link>
        </div>
      )}
    </div>
  );
}
