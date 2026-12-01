import type { CSSProperties } from 'react';
import Header from '@/components/layout/Header';
import s from './Skeletons.module.css';

/** One shimmering placeholder block. */
export function Bone({ w = '100%', h = 14, r, className, style }: { w?: number | string; h?: number | string; r?: number; className?: string; style?: CSSProperties }) {
  return <span aria-hidden className={`${s.bone} ${className ?? ''}`} style={{ width: w, height: h, borderRadius: r, ...style }} />;
}

function Loading({ label }: { label: string }) {
  return <span role="status" className={s.srOnly}>{label}</span>;
}

export function ProductCardSkeleton() {
  return (
    <div className={s.card}>
      <Bone className={s.square} h="auto" />
      <div className={s.cardBody}>
        <Bone w="85%" />
        <Bone w="55%" />
        <Bone w="40%" h={18} style={{ marginTop: 4 }} />
        <Bone h={38} r={6} style={{ marginTop: 6 }} />
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="product-grid">
      {Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  );
}

/** Listing pages: category, offers, snacks, search… */
export function ListingSkeleton() {
  return (
    <>
      <Header />
      <main className={s.page} aria-busy="true">
        <Loading label="جارٍ تحميل المنتجات" />
        <div className="container">
          <div className={s.titleRow}>
            <Bone w={220} h={26} />
            <Bone w={90} h={16} />
          </div>
          <GridSkeleton />
        </div>
      </main>
    </>
  );
}

export function ProductSkeleton() {
  return (
    <>
      <Header />
      <main aria-busy="true">
        <Loading label="جارٍ تحميل المنتج" />
        <div className={s.product}>
          <Bone w={180} h={12} />
          <Bone className={s.square} h="auto" r={8} />
          <div className={s.thumbs}>
            {[0, 1, 2, 3].map((i) => <Bone key={i} w={64} h={64} r={6} />)}
          </div>
          <Bone w="80%" h={22} />
          <Bone w="35%" />
          <Bone w={140} h={28} style={{ marginTop: 6 }} />
          <Bone h={48} r={8} style={{ marginTop: 10 }} />
          <Bone w="95%" style={{ marginTop: 14 }} />
          <Bone w="90%" />
          <Bone w="70%" />
        </div>
      </main>
    </>
  );
}

/** Blog list, articles and the info pages (about, privacy…). */
export function ArticleSkeleton({ cards = false }: { cards?: boolean }) {
  return (
    <>
      <Header />
      <main className={s.page} aria-busy="true" style={{ background: 'var(--bg-off)' }}>
        <Loading label="جارٍ تحميل الصفحة" />
        <div className="container">
          <Bone w={160} h={12} style={{ marginBottom: 20 }} />
          <Bone className={s.hero} />
          {cards ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} className={s.card} style={{ borderColor: 'var(--border)' }}>
                  <Bone h="auto" style={{ aspectRatio: '16 / 10', borderRadius: 0 }} />
                  <div className={s.cardBody}>
                    <Bone w={90} h={11} />
                    <Bone w="90%" h={18} />
                    <Bone w="100%" />
                    <Bone w="75%" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={s.article}>
              <Bone w="40%" h={20} />
              <Bone w="100%" />
              <Bone w="96%" />
              <Bone w="88%" />
              <Bone w="35%" h={20} style={{ marginTop: 16 }} />
              <Bone w="100%" />
              <Bone w="92%" />
            </div>
          )}
        </div>
      </main>
    </>
  );
}
