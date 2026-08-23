import ProductViewClient from './ProductClient';
import { getProductBySlugOrId, getProductsByCategory } from '@/services/db';
import { notFound } from 'next/navigation';

export default async function ProductViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const product = await getProductBySlugOrId(id);
  
  if (!product) {
    notFound();
  }

  // Fetch some products for related/bundle (we just get 5 new arrivals as fallback)
  const relatedProducts = await getProductsByCategory('new-arrivals');
  
  // Filter out the current product
  const filteredRelated = relatedProducts.filter((p: any) => p.id !== product.id);

  return (
    <ProductViewClient 
      product={product} 
      relatedProducts={filteredRelated} 
    />
  );
}
