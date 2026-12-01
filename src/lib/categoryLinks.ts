/** Categories that have their own page; every other category uses /category/[slug]. */
const DEDICATED: Record<string, string> = {
  'new-arrivals': '/new-arrivals',
  'summer-offers': '/summer-offers',
  subscriptions: '/subscriptions',
  detox: '/detox',
  snacks: '/snacks',
};

export const categoryHref = (slug: string) => DEDICATED[slug] ?? `/category/${encodeURIComponent(slug)}`;

/** Home page already has hand-built sections for these. */
export const HOME_FIXED_SLUGS = Object.keys(DEDICATED);

export type NavCategory = { name: string; slug: string; href: string };

/** Shown until the live list loads (and if it can't load). */
export const FALLBACK_NAV: NavCategory[] = [
  { name: 'وصل حديثاً', slug: 'new-arrivals', href: '/new-arrivals' },
  { name: 'عروض الصيف', slug: 'summer-offers', href: '/summer-offers' },
  { name: 'اشتراكات', slug: 'subscriptions', href: '/subscriptions' },
  { name: 'ديتوكس وطرد سوائل', slug: 'detox', href: '/detox' },
  { name: 'سناكس', slug: 'snacks', href: '/snacks' },
];
