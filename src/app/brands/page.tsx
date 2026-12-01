import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage, { infoStyles as s } from '@/components/layout/InfoPage';
import { getActiveBrands } from '@/services/db';

// Cached for 10 minutes; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 600;

export const metadata: Metadata = {
  title: 'الماركات التجارية',
  description: 'الماركات العالمية الموثوقة المتوفرة في متجر روح الرشاقة للمكملات ومنتجات التنحيف.',
  alternates: { canonical: '/brands' },
};

export default async function BrandsPage() {
  const brands = await getActiveBrands();

  return (
    <InfoPage title="الماركات التجارية" subtitle="علامات تجارية موثوقة نوفرها لك">
      {brands.length === 0 ? (
        <div className={s.empty}>
          <i className="fa-solid fa-tags" />
          <p>لا توجد ماركات مضافة حالياً.</p>
          <Link href="/search?q=" className={s.btn}>جميع المنتجات</Link>
        </div>
      ) : (
        <div className={s.grid}>
          {brands.map((brand) => (
            <Link key={brand.id} href={`/search?q=${encodeURIComponent(brand.name)}`} className={s.tile}>
              {brand.logo ? (
                <img src={brand.logo} alt={brand.name} style={{ height: 80, objectFit: 'contain' }} loading="lazy" />
              ) : (
                <span className={s.tileIcon}><i className="fa-solid fa-tag" /></span>
              )}
              <h3>{brand.name}</h3>
              {brand.description && <p>{brand.description}</p>}
            </Link>
          ))}
        </div>
      )}
    </InfoPage>
  );
}
