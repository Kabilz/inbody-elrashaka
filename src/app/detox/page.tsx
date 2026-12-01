import React from 'react';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from '../category/[id]/CategoryResults';
import { getProductsByCategory } from '@/services/db';

// Cached for 10 minutes; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 600;

export const metadata: Metadata = {
  title: 'منتجات طرد السوائل والأملاح',
  description: 'منتجات طبيعية لطرد السوائل والأملاح وتنظيف القولون من روح الرشاقة.',
  alternates: { canonical: '/detox' },
};

export default async function DetoxPage() {
  const products = await getProductsByCategory('detox');
  return (
    <>
      <Header />
      <main style={{ padding: '40px 0 80px', minHeight: 'calc(100vh - var(--header-h))' }}>
        <div className="container">
          <CategoryResults products={products} title="منتجات طرد السوائل والأملاح" categorySlug="detox" />
        </div>
      </main>
      <Footer />
    </>
  );
}
