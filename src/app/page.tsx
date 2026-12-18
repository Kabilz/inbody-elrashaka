import React from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSlider from '@/components/sections/HeroSlider';
import ProductCard from '@/components/ui/ProductCard';
import ProductSlider from '@/components/sections/ProductSlider';
import TestimonialsSlider from '@/components/sections/TestimonialsSlider';
import Link from 'next/link';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, STORE_COMMERCIAL_REGISTER, STORE_LEGAL_NAME } from '@/lib/site';

import { getAllCategories, getProductsByCategory, getSiteSetting } from '@/services/db';
import { HOME_FIXED_SLUGS, categoryHref } from '@/lib/categoryLinks';
import SmartImage from '@/components/ui/SmartImage';
import TabbyDisclaimer from '@/components/ui/TabbyDisclaimer';
import { TABBY } from '@/lib/startTabby';
import { currentArtwork, isExternalLink, resolveHomeBanners, type HomeBanner } from '@/lib/homeBanners';

/** External links open in a new tab; store pages stay in the tab. */
function BannerLink({ banner, className = 'promo-banner', style, children }: { banner: HomeBanner; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return isExternalLink(banner.link) ? (
    <a href={banner.link} target="_blank" rel="noopener noreferrer" className={className} style={style} aria-label={banner.alt}>{children}</a>
  ) : (
    <Link href={banner.link} className={className} style={style} aria-label={banner.alt}>{children}</Link>
  );
}

function WideBanner({ banner }: { banner: HomeBanner }) {
  return (
    <section className="container" style={{ marginBottom: '48px' }}>
      <BannerLink banner={banner}>
        <SmartImage src={banner.image} alt={banner.alt} width={1600} height={600} sizes="(max-width: 1320px) 100vw, 1272px" style={{ width: '100%', height: 'auto' }} />
      </BannerLink>
    </section>
  );
}

// Cached for 1 minute; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 60;

/** Products shown per home-page row; "عرض الكل" opens the full category. */
const HOME_ROW_LIMIT = 12;
const homeRow = async (slug: string) => (await getProductsByCategory(slug)).slice(0, HOME_ROW_LIMIT);

export default async function Home() {
  const PRODUCTS_NEW = await homeRow('new-arrivals');
  const PRODUCTS_SUMMER = await homeRow('summer-offers');
  const PRODUCTS_SUBSCRIPTIONS = await homeRow('subscriptions');
  const PRODUCTS_SNACKS = await homeRow('snacks');
  // Categories added in the admin get their own row, in the admin's display order.
  const extraSections = (
    await Promise.all(
      (await getAllCategories())
        .filter((c: { slug: string }) => !HOME_FIXED_SLUGS.includes(c.slug))
        .map(async (c: { name: string; slug: string }) => ({ ...c, products: await homeRow(c.slug) })),
    )
  ).filter((c) => c.products.length > 0);
  const banners = resolveHomeBanners(await getSiteSetting('home_banners'));
  const heroSlides = await getSiteSetting<{ image: string; title?: string; desc?: string; link?: string }[]>('hero_slides');
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Store',
            name: SITE_NAME,
            description: SITE_DESCRIPTION,
            url: SITE_URL,
            logo: `${SITE_URL}/logo.png`,
            image: `${SITE_URL}/logo.png`,
            legalName: STORE_LEGAL_NAME,
            identifier: { '@type': 'PropertyValue', propertyID: 'CR', value: STORE_COMMERCIAL_REGISTER },
            telephone: '+966591640335',
            priceRange: '$$',
            address: { '@type': 'PostalAddress', addressCountry: 'SA' },
          }).replace(/</g, '\\u003c'),
        }}
      />
      <Header />
      <main>
        {/* ═══ 3. Hero Slider ═══ */}
        <HeroSlider slides={Array.isArray(heroSlides) ? heroSlides.map((h) => ({ ...h, image: currentArtwork(h.image) })) : undefined} />
        {/* The banner above carries Tabby's logo, so its legal text goes right under it */}
        {TABBY && <div className="container" style={{ margin: '-48px auto 48px' }}><TabbyDisclaimer /></div>}

        {/* ═══ 4. وصل حديثاً (New Arrivals — Tab Style) ═══ */}
        {PRODUCTS_NEW.length > 0 && (
        <section className="container" style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <span style={{
              display: 'inline-block',
              padding: '10px 28px',
              fontSize: '.95rem',
              fontWeight: 800,
              color: 'white',
              backgroundColor: 'var(--primary-dark)',
              cursor: 'pointer',
            }}>
              وصــــل حديــــثاً
            </span>
            <Link href="/new-arrivals" style={{ fontWeight: 700, color: 'var(--primary-dark)', fontSize: '.9rem' }}>عرض الكل <i className="fa-solid fa-arrow-left"></i></Link>
          </div>
          <div className="product-grid">
            {PRODUCTS_NEW.map(product => (
              <ProductCard key={String(product.id)} {...product} id={String(product.id)} />
            ))}
          </div>
        </section>
        )}

        {/* ═══ 5. عروض الصيف (Summer Offers) — hidden while it has no products ═══ */}
        {PRODUCTS_SUMMER.length > 0 && (
        <section className="container" style={{ marginBottom: '48px' }}>
          <div className="d-flex justify-between align-center mb-24">
            <h2 className="section-title mb-0" style={{ flex: 1 }}>
              عروض الصيف
              <Link href="/summer-offers" className="title-link">عرض الكل <i className="fa-solid fa-arrow-left"></i></Link>
            </h2>
          </div>
          <div className="product-grid">
            {PRODUCTS_SUMMER.map(product => (
              <ProductCard key={String(product.id)} {...product} id={String(product.id)} />
            ))}
          </div>
        </section>
        )}

        {/* ═══ 6. سناكس — same place as on tofitness: before the booking banner and subscriptions ═══ */}
        <WideBanner banner={banners.snacks} />
        <ProductSlider
          title="سناكس"
          products={PRODUCTS_SNACKS}
          viewAllLink="/snacks"
        />

        {/* ═══ 7. Two Banners ═══ */}
        <section className="container" style={{ marginBottom: '48px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
            <BannerLink banner={banners.booking} style={{ aspectRatio: '3/2' }}>
              <SmartImage src={banners.booking.image} alt={banners.booking.alt} fill sizes="(max-width: 1320px) 100vw, 1272px" />
              <div className="overlay"><span>{banners.booking.alt}</span></div>
            </BannerLink>
            <BannerLink banner={banners.stories} style={{ aspectRatio: '3/2' }}>
              <SmartImage src={banners.stories.image} alt={banners.stories.alt} fill sizes="(max-width: 1320px) 100vw, 1272px" />
            </BannerLink>
          </div>
        </section>

        {/* ═══ 8. عروض الاشتراكات (Subscription Offers — Tab Style) ═══ */}
        <section className="container" style={{ marginBottom: '48px', paddingTop: '40px', paddingBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <span style={{
              display: 'inline-block',
              padding: '10px 28px',
              fontSize: '.95rem',
              fontWeight: 800,
              color: 'white',
              backgroundColor: 'var(--primary-dark)',
              cursor: 'pointer',
            }}>
              عــــروض الاشـــــتراكـــات
            </span>
            <Link href="/subscriptions" style={{ fontWeight: 700, color: 'var(--primary-dark)', fontSize: '.9rem' }}>عرض الكل <i className="fa-solid fa-arrow-left"></i></Link>
          </div>
          <div className="product-grid">
            {PRODUCTS_SUBSCRIPTIONS.map(product => (
              <ProductCard key={String(product.id)} {...product} id={String(product.id)} />
            ))}
          </div>
        </section>

        {/* ═══ 9. Full-width Banner ═══ */}
        <WideBanner banner={banners.body_goal} />

        {extraSections.map((c) => (
          <ProductSlider key={c.slug} title={c.name} products={c.products} viewAllLink={categoryHref(c.slug)} />
        ))}

        {/* ═══ 12. آراء العملاء (Testimonials Slider) ═══ */}
        <TestimonialsSlider />

        {/* ═══ 13. Features Strip ═══ */}
        <section className="container" style={{ marginBottom: '72px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            {[
              { icon: 'fa-award', title: 'منتجات عالميه', desc: 'أكثر من 100 منتج لحياه صحيه' },
              { icon: 'fa-podcast', title: 'خدمه متكامله', desc: 'تسوق واستشر خبراء التغذيه علي مدار الساعه' },
              { icon: 'fa-sack-dollar', title: 'ادفع الان أو لاحقا', desc: 'اختر من بين وسائل الدفع الأجل والمباشر بأمان تام' }
            ].map((feature, idx) => (
              <div key={idx} style={{
                padding: '48px 24px',
                background: '#f4f5f6', // Light grey matching screenshot
                borderRadius: '0', // Square corners like screenshot
                textAlign: 'center',
                transition: 'var(--transition)',
              }}>
                <div style={{
                  width: '80px', height: '80px',
                  background: 'var(--primary)', // Dark green circle
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '2rem', color: '#fff',
                  margin: '0 auto 24px'
                }}>
                  <i className={`fa-solid ${feature.icon}`}></i>
                </div>
                <h4 style={{ fontSize: '1.2rem', fontWeight: 900, marginBottom: '12px', color: '#111' }}>{feature.title}</h4>
                <p style={{ fontSize: '.95rem', color: '#666', margin: 0 }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
