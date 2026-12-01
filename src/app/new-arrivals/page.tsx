import React from 'react';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from '../category/[id]/CategoryResults';
import { getProductsByCategory } from '@/services/db';

// Cached for 10 minutes; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 600;

export const metadata: Metadata = {
  title: 'أحدث المنتجات',
  description: 'أحدث منتجات التنحيف والمكملات الغذائية الواصلة إلى متجر روح الرشاقة.',
  alternates: { canonical: '/new-arrivals' },
};

export default async function NewArrivalsPage() {
  const products = await getProductsByCategory('new-arrivals');
  return (
    <>
      <Header />
      <main style={{ padding: '40px 0 80px', minHeight: 'calc(100vh - var(--header-h))' }}>
        <div className="container">
          <CategoryResults products={products} title="أحدث المنتجات" categorySlug="new-arrivals" />
        </div>
      </main>
      <Footer />
    </>
  );
}
