'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ALL_PRODUCTS } from '@/data/products';
import ProductCard from '@/components/ui/ProductCard';
import styles from './page.module.css';
import Link from 'next/link';

export default function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';

  const normalizedQuery = query.toLowerCase().trim();
  
  const results = ALL_PRODUCTS.filter(product => {
    return product.title.toLowerCase().includes(normalizedQuery) ||
           (product.description && product.description.toLowerCase().includes(normalizedQuery));
  });

  const [displayedCount, setDisplayedCount] = useState(6);
  
  const handleLoadMore = () => {
    setDisplayedCount(prev => prev + 6);
  };

  const paginatedResults = results.slice(0, displayedCount);
  const hasMore = displayedCount < results.length;

  return (
    <div>
      <div className={styles.header}>
        <div className={styles.breadcrumb}>
          <Link href="/">الرئيسية</Link> &lt; البحث عن ({query})
        </div>
        <h1 className={styles.title}>البحث عن ({query}) - أكثر من {results.length} منتج</h1>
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
