'use client';

import React, { useState } from 'react';
import { PRODUCTS_NEW, PRODUCTS_SUMMER, PRODUCTS_SUBSCRIPTIONS, PRODUCTS_DETOX, PRODUCTS_SNACKS, ALL_PRODUCTS } from '@/data/products';
import ProductCard from '@/components/ui/ProductCard';
import styles from '@/app/search/page.module.css';
import Link from 'next/link';

interface CategoryResultsProps {
  categoryId: string;
}

export default function CategoryResults({ categoryId }: CategoryResultsProps) {
  let results = [];
  let title = '';

  switch (categoryId) {
    case 'new':
      results = PRODUCTS_NEW;
      title = 'أحدث المنتجات';
      break;
    case 'summer':
      results = PRODUCTS_SUMMER;
      title = 'عروض الصيف';
      break;
    case 'subscriptions':
      results = PRODUCTS_SUBSCRIPTIONS;
      title = 'الاشتراكات';
      break;
    case 'detox':
      results = PRODUCTS_DETOX;
      title = 'منتجات طرد السوائل والأملاح';
      break;
    case 'snacks':
      results = PRODUCTS_SNACKS;
      title = 'سناكات صحية';
      break;
    default:
      results = ALL_PRODUCTS;
      title = 'كل المنتجات';
  }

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
          <Link href="/">الرئيسية</Link> &lt; {title}
        </div>
        <h1 className={styles.title}>{title} - أكثر من {results.length} منتج</h1>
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
          <i className="fa-solid fa-box-open"></i>
          <h2>لا توجد منتجات حالياً في هذا القسم</h2>
          <Link href="/" className={styles.backBtn}>العودة للرئيسية</Link>
        </div>
      )}
    </div>
  );
}
