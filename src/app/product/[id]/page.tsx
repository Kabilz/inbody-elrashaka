import type { Metadata } from 'next';
import { cache } from 'react';
import ProductViewClient from './ProductClient';
import { getApprovedReviews, getProductBySlugOrId, getProductsByCategory } from '@/services/db';
import { formatDate } from '@/app/blog/formatDate';
import { notFound } from 'next/navigation';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { createPublicClient } from '@/lib/storeCache';

// Cached for 1 minute; admin saves expire it immediately (see lib/storeCache.ts).
export const revalidate = 60;

// Pre-build every active product; new ones are built and cached on first visit.
export async function generateStaticParams() {
  const { data } = await createPublicClient().from('products').select('id').eq('is_active', true);
  return (data ?? []).map((p) => ({ id: p.id }));
}

// One database read per request, shared by generateMetadata and the page.
const getProduct = cache((id: string) => getProductBySlugOrId(decodeURIComponent(id)));

const plain = (html?: string | null, max = 160) =>
  (html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

const absolute = (src: string) => (src.startsWith('http') ? src : `${SITE_URL}${src}`);

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: 'المنتج غير متوفر' };

  const description = product.seoDescription || plain(product.shortDescription) || plain(product.description) || `${product.title} من متجر ${SITE_NAME}.`;
  return {
    title: product.seoTitle || product.title,
    description,
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      type: 'website',
      title: product.title,
      description,
      url: `/product/${product.id}`,
      images: product.images.length ? product.images.slice(0, 4).map((url: string) => ({ url: absolute(url), alt: product.title })) : undefined,
    },
  };
}

export default async function ProductViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  // Fetch some products for related/bundle (we just get 5 new arrivals as fallback)
  const [relatedProducts, approvedReviews] = await Promise.all([
    getProductsByCategory('new-arrivals'),
    getApprovedReviews(product.id),
  ]);
  // Dates are written here so the server and the browser always show the same text
  const reviews = approvedReviews.map(({ createdAt, ...r }) => ({ ...r, date: formatDate(createdAt) }));

  // Filter out the current product
  const filteredRelated = relatedProducts.filter((p: any) => p.id !== product.id);

  // Structured data so search engines can show price and availability.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: plain(product.shortDescription || product.description, 500) || undefined,
    image: product.images.map(absolute),
    sku: product.sku || undefined,
    url: `${SITE_URL}/product/${product.id}`,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'SAR',
      price: product.currentPrice,
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${SITE_URL}/product/${product.id}`,
      seller: { '@type': 'Organization', name: SITE_NAME },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so product text can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ProductViewClient
        product={product}
        relatedProducts={filteredRelated}
        reviews={reviews}
      />
    </>
  );
}
