import React from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryResults from '../category/[id]/CategoryResults';

export default function DetoxPage() {
  return (
    <>
      <Header />
      <main style={{ padding: '40px 0 80px', minHeight: 'calc(100vh - var(--header-h))' }}>
        <div className="container">
          <CategoryResults categoryId="detox" />
        </div>
      </main>
      <Footer />
    </>
  );
}
