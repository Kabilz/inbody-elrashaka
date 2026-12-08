import React from 'react';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from '../category/[id]/CategoryResults';
import { getProductsByCategory } from '@/services/db';

// Cached for 1 minute; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 60;

export const metadata: Metadata = {
  title: 'الاشتراكات والأنظمة الغذائية',
  description: 'اشتراكات متابعة مع أخصائي تغذية وأنظمة غذائية لإنقاص الوزن وبناء العضلات.',
  alternates: { canonical: '/subscriptions' },
};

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
