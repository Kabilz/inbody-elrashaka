import React from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from '../category/[id]/CategoryResults';
import { getProductsByCategory } from '@/services/db';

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
