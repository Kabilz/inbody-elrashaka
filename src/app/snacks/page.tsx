import React from 'react';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from '../category/[id]/CategoryResults';
import { getProductsByCategory } from '@/services/db';

// Cached for 10 minutes; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 600;

export const metadata: Metadata = {
  title: 'السناكس الصحية',
  description: 'سناكس صحية وبروتين بار وحلويات بدون سكر تناسب نظامك الغذائي.',
  alternates: { canonical: '/snacks' },
};

export default async function SnacksPage() {
  const products = await getProductsByCategory('snacks');
  return (
    <>
      <Header />
      <main style={{ padding: '40px 0 80px', minHeight: 'calc(100vh - var(--header-h))' }}>
        <div className="container">
          <CategoryResults products={products} title="سناكات صحية" categorySlug="snacks" />
        </div>
      </main>
      <Footer />
    </>
  );
}
