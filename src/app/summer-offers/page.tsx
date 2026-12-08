import React from 'react';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from '../category/[id]/CategoryResults';
import { getProductsByCategory } from '@/services/db';

// Cached for 1 minute; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 60;

export const metadata: Metadata = {
  title: 'عروض الصيف',
  description: 'خصومات وعروض الصيف على منتجات التغذية الصحية والسناكس في روح الرشاقة.',
  alternates: { canonical: '/summer-offers' },
};

export default async function SummerOffersPage() {
  const products = await getProductsByCategory('summer-offers');
  return (
    <>
      <Header />
      <main style={{ padding: '40px 0 80px', minHeight: 'calc(100vh - var(--header-h))' }}>
        <div className="container">
          <CategoryResults products={products} title="عروض الصيف" categorySlug="summer-offers" />
        </div>
      </main>
      <Footer />
    </>
  );
}
