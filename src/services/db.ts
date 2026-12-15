import { createPublicClient } from '@/lib/storeCache';
import { categoryHref } from '@/lib/categoryLinks';
import { needsChoice, parseOptions } from '@/lib/productOptions';

export async function getProductsByCategory(categorySlug: string) {
  const supabase = createPublicClient();
  
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      categories!inner (slug),
      product_images (url)
    `)
    .eq('categories.slug', categorySlug)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching products by category:', error);
    return [];
  }

  return toCards(data, categorySlug === 'new-arrivals');
}

/** Active products whose name or description contains the words searched for. */
export async function searchProducts(query: string) {
  // Characters that would break the PostgREST filter syntax are dropped
  const words = query.replace(/[,()*%\\:"']/g, ' ').split(/\s+/).filter(Boolean).slice(0, 5);
  if (!words.length) return [];
  let q = createPublicClient().from('products').select('*, product_images (url)').eq('is_active', true);
  // Every word must match, in the name or the description
  for (const w of words) q = q.or(`name.ilike.*${w}*,description.ilike.*${w}*`);
  const { data, error } = await q.order('created_at', { ascending: false }).limit(120);
  if (error) {
    console.error('Error searching products:', error);
    return [];
  }
  return toCards(data, false);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toCards(data: any[], newBadge: boolean) {
  // Products that can be bought come first; sold-out ones keep their order after them
  const sellable = (p: { stock_quantity: number | null; stock_status: string | null }) =>
    (p.stock_quantity ?? 0) > 0 || p.stock_status === 'on_backorder';
  const sorted = [...data].sort((a, b) => Number(sellable(b)) - Number(sellable(a)));

  // Map to the format expected by the frontend components
  return sorted.map((product) => ({
    id: product.id,
    title: product.name,
    slug: product.slug,
    image: product.product_images?.[0]?.url || '/placeholder.png',
    currentPrice: Number(product.sale_price) || Number(product.price),
    oldPrice: product.sale_price ? Number(product.price) : undefined,
    discountBadge: product.sale_price ? `${Math.round(((product.price - product.sale_price) / product.price) * 100)}٪ خصم` : undefined,
    newBadge,
    rating: 5, // Mock rating for now as we don't have aggregated reviews yet
    reviewsCount: 10 + (parseInt(String(product.id).replace(/[^0-9a-f]/gi, '').slice(-4), 16) % 50),
    description: product.description,
    shortDescription: product.short_description,
    images: product.product_images?.map((img: any) => img.url) || [],
    inStock: (product.stock_quantity ?? 0) > 0 || product.stock_status === 'on_backorder',
    // Cards send the shopper to the product page to pick a flavour or size first
    needsChoice: needsChoice(parseOptions(product.options)),
  }));
}

export async function getProductBySlugOrId(idOrSlug: string) {
  const supabase = createPublicClient();
  
  // Try matching by id first (UUID), if it fails, match by slug
  let query = supabase.from('products').select(`*, product_images (url), categories (name, slug)`);
  
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  
  if (isUuid) {
    query = query.eq('id', idOrSlug);
  } else {
    query = query.eq('slug', idOrSlug);
  }

  const { data, error } = await query.order('display_order', { referencedTable: 'product_images' }).single();

  if (error || !data) {
    console.error('Error fetching product:', error);
    return null;
  }

  return {
    id: data.id,
    title: data.name,
    slug: data.slug,
    image: data.product_images?.[0]?.url || '/placeholder.png',
    currentPrice: Number(data.sale_price) || Number(data.price),
    oldPrice: data.sale_price ? Number(data.price) : undefined,
    discountBadge: data.sale_price ? `${Math.round(((data.price - data.sale_price) / data.price) * 100)}٪ خصم` : undefined,
    rating: 5,
    reviewsCount: 24,
    description: data.description,
    shortDescription: data.short_description,
    images: data.product_images?.map((img: any) => img.url) || [],
    ingredients: data.ingredients ? data.ingredients.split(',') : [],
    instructions: data.usage_instructions,
    inStock: (data.stock_quantity ?? 0) > 0 || data.stock_status === 'on_backorder',
    options: parseOptions(data.options),
    category: data.categories ? { name: data.categories.name as string, href: categoryHref(data.categories.slug) } : null,
    sku: data.sku as string | null,
    seoTitle: data.seo_title as string | null,
    seoDescription: data.seo_description as string | null,
  };
}

export type ProductReview = { id: string; rating: number; comment: string | null; createdAt: string };

/** Newest reviews an admin has published. The public read policy hides the rest. */
export async function getApprovedReviews(productId: string): Promise<ProductReview[]> {
  const { data, error } = await createPublicClient()
    .from('reviews')
    .select('id, rating, comment, created_at')
    .eq('product_id', productId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }
  return data.map((r) => ({ id: r.id, rating: r.rating, comment: r.comment, createdAt: r.created_at }));
}

export async function getAllCategories() {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
    
  if (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
  return data;
}

export async function getPublishedBlogPosts() {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from('blog_posts')
    .select('id, title, slug, excerpt, cover_image, published_at, created_at')
    .in('status', ['published', 'scheduled'])
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false, nullsFirst: false });

  if (error) {
    console.error('Error fetching blog posts:', error);
    return [];
  }
  return data;
}

export async function getBlogPostBySlug(slug: string) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .in('status', ['published', 'scheduled'])
    .lte('published_at', new Date().toISOString())
    .maybeSingle();

  if (error) {
    console.error('Error fetching blog post:', error);
    return null;
  }
  return data;
}

export async function getActiveBrands() {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from('brands')
    .select('id, name, slug, description, logo')
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching brands:', error);
    return [];
  }
  return data;
}

export async function getSiteSetting<T = unknown>(key: string): Promise<T | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase.from('site_settings').select('value').eq('key', key).maybeSingle();
  if (error) {
    console.error(`Error fetching setting ${key}:`, error);
    return null;
  }
  return (data?.value ?? null) as T | null;
}
