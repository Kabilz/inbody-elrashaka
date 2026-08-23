'use client';

import React, { useState } from 'react';
import ProductCard from '@/components/ui/ProductCard';
import styles from '@/app/search/page.module.css';
import Link from 'next/link';

interface CategoryResultsProps {
  products: any[];
  title: string;
  categorySlug: string;
}

export default function CategoryResults({ products, title, categorySlug }: CategoryResultsProps) {
  const [displayedCount, setDisplayedCount] = useState(6);
  
  const handleLoadMore = () => {
    setDisplayedCount(prev => prev + 6);
  };

  const paginatedResults = products.slice(0, displayedCount);
  const hasMore = displayedCount < products.length;

  return (
    <div>
      <div className={styles.header}>
        <div className={styles.breadcrumb}>
          <Link href="/">الرئيسية</Link> &lt; {title}
        </div>
        <h1 className={styles.title}>{title} - أكثر من {products.length} منتج</h1>
      </div>

      {products.length > 0 ? (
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
          <i className="fa-solid fa-box-open"></i>
          <h2>لا توجد منتجات حالياً في هذا القسم</h2>
          <Link href="/" className={styles.backBtn}>العودة للرئيسية</Link>
        </div>
      )}
    </div>
  );
}
