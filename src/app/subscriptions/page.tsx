import React from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from '../category/[id]/CategoryResults';
import { getProductsByCategory } from '@/services/db';

export default async function SubscriptionsPage() {
  const products = await getProductsByCategory('subscriptions');
  return (
    <>
      <Header />
      <main style={{ padding: '40px 0 80px', minHeight: 'calc(100vh - var(--header-h))' }}>
        <div className="container">
          <CategoryResults products={products} title="الاشتراكات" categorySlug="subscriptions" />
        </div>
      </main>
      <Footer />
    </>
  );
}
