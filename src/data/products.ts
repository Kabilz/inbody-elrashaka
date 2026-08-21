export interface Product {
  id: number | string;
  title: string;
  image: string;
  currentPrice: number;
  oldPrice?: number;
  discountBadge?: string;
  newBadge?: boolean;
  rating?: number;
  reviewsCount?: number;
  description?: string;
  ingredients?: string[];
  instructions?: string;
  images?: string[];
}

export const PRODUCTS_NEW: Product[] = [
  { id: 1, title: 'بروتين واي عضوي طبيعي', image: '/mockup_protein.png', currentPrice: 189, oldPrice: 249, discountBadge: '٢٤٪ خصم', newBadge: true, rating: 5, reviewsCount: 24 },
  { id: 2, title: 'كولاجين مارين مع فيتامين C', image: '/mockup_collagen.png', currentPrice: 229, rating: 4.5, reviewsCount: 18 },
];

export const PRODUCTS_SUMMER: Product[] = [
  { id: 3, title: 'قهوة خضراء مع الكراتين', image: '/mockup_green_coffee.png', currentPrice: 149, oldPrice: 199, discountBadge: '٢٥٪ خصم', rating: 5, reviewsCount: 36 },
  { id: 4, title: 'فيتامين D3 + K2', image: '/mockup_vitamin_d.png', currentPrice: 99, oldPrice: 139, discountBadge: '٢٩٪ خصم', rating: 4.5, reviewsCount: 41 },
  { id: 5, title: 'شاي أخضر للتخسيس', image: '/mockup_supplements.png', currentPrice: 69, oldPrice: 99, discountBadge: '٣٠٪ خصم' },
  { id: 6, title: 'مكمل أوميغا 3 الطبيعي', image: '/mockup_collagen.png', currentPrice: 119, oldPrice: 149, discountBadge: '٢٠٪ خصم' },
  { id: 7, title: 'حبوب حرق الدهون النباتية', image: '/mockup_green_coffee.png', currentPrice: 179 },
  { id: 8, title: 'برنامج التخسيس 30 يوم', image: '/mockup_protein.png', currentPrice: 399, oldPrice: 469, discountBadge: '١٥٪ خصم' },
  { id: 30, title: 'كبسولات الشاي الأخضر', image: '/mockup_vitamin_d.png', currentPrice: 89, oldPrice: 119, discountBadge: '٢٥٪ خصم' },
  { id: 31, title: 'مكمل المغنيسيوم', image: '/mockup_supplements.png', currentPrice: 79, rating: 5, reviewsCount: 12 },
];

export const PRODUCTS_SUBSCRIPTIONS: Product[] = [
  { id: 9, title: 'اشتراك شهري - برنامج التخسيس', image: '/mockup_protein.png', currentPrice: 299, oldPrice: 399, discountBadge: '٢٥٪ خصم', rating: 5, reviewsCount: 15 },
  { id: 10, title: 'اشتراك 3 أشهر - برنامج بناء العضلات', image: '/mockup_supplements.png', currentPrice: 699, oldPrice: 899, discountBadge: '٢٢٪ خصم', rating: 5, reviewsCount: 8 },
];

export const PRODUCTS_DETOX: Product[] = [
  { id: 11, title: 'كبسولات طرد السوائل', image: '/mockup_supplements.png', currentPrice: 89, oldPrice: 119, discountBadge: '٢٥٪ خصم', rating: 5, reviewsCount: 22 },
  { id: 12, title: 'شاي التنحيف الأخضر', image: '/mockup_green_coffee.png', currentPrice: 59, rating: 4.5, reviewsCount: 31 },
  { id: 13, title: 'مكمل تصريف السوائل', image: '/mockup_vitamin_d.png', currentPrice: 109, oldPrice: 139, discountBadge: '٢٢٪ خصم' },
  { id: 14, title: 'أعشاب طبيعية للتخلص من الأملاح', image: '/mockup_collagen.png', currentPrice: 79, rating: 5, reviewsCount: 18 },
  { id: 15, title: 'كبسولات الهندباء', image: '/mockup_protein.png', currentPrice: 99, oldPrice: 129, discountBadge: '٢٣٪ خصم' },
  { id: 16, title: 'مشروب الديتوكس', image: '/mockup_supplements.png', currentPrice: 69, rating: 5, reviewsCount: 45 },
  { id: 17, title: 'شاي البابونج للتصريف', image: '/mockup_green_coffee.png', currentPrice: 49, oldPrice: 69, discountBadge: '٢٩٪ خصم' },
  { id: 18, title: 'حبوب البوتاسيوم الطبيعي', image: '/mockup_vitamin_d.png', currentPrice: 89, rating: 4.5, reviewsCount: 14 },
  { id: 19, title: 'مكمل الكركم والزنجبيل', image: '/mockup_collagen.png', currentPrice: 119, oldPrice: 149, discountBadge: '٢٠٪ خصم' },
];

export const PRODUCTS_SNACKS: Product[] = [
  { id: 20, title: 'بروتين بار شوكولاتة', image: '/mockup_protein.png', currentPrice: 15, rating: 5, reviewsCount: 88 },
  { id: 21, title: 'بروتين بار كراميل', image: '/mockup_collagen.png', currentPrice: 15, rating: 5, reviewsCount: 67 },
  { id: 22, title: 'رقائق بروتين مقرمشة', image: '/mockup_green_coffee.png', currentPrice: 25, oldPrice: 35, discountBadge: '٢٩٪ خصم' },
  { id: 23, title: 'كوكيز بروتين', image: '/mockup_vitamin_d.png', currentPrice: 19, rating: 4.5, reviewsCount: 42 },
  { id: 24, title: 'شوكولاتة داكنة صحية', image: '/mockup_supplements.png', currentPrice: 29, rating: 5, reviewsCount: 55 },
  { id: 25, title: 'مكسرات مشكلة بالبروتين', image: '/mockup_protein.png', currentPrice: 39, oldPrice: 49, discountBadge: '٢٠٪ خصم' },
  { id: 26, title: 'ألواح الجرانولا', image: '/mockup_collagen.png', currentPrice: 22, rating: 5, reviewsCount: 34 },
  { id: 27, title: 'بسكويت الشوفان', image: '/mockup_green_coffee.png', currentPrice: 18, rating: 4.5, reviewsCount: 28 },
  { id: 28, title: 'كيك بروتين بدون سكر', image: '/mockup_vitamin_d.png', currentPrice: 35, oldPrice: 45, discountBadge: '٢٢٪ خصم' },
  { id: 29, title: 'زبدة الفول السوداني', image: '/mockup_supplements.png', currentPrice: 45, rating: 5, reviewsCount: 61 },
];

export const ALL_PRODUCTS = [
  ...PRODUCTS_NEW,
  ...PRODUCTS_SUMMER,
  ...PRODUCTS_SUBSCRIPTIONS,
  ...PRODUCTS_DETOX,
  ...PRODUCTS_SNACKS,
];

// Helper to get a product by ID
export function getProductById(id: string | number): Product | undefined {
  return ALL_PRODUCTS.find(p => p.id.toString() === id.toString());
}
