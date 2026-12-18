/** Fixed promo-banner slots on the home page, editable from /admin/homepage. Stored in site_settings under `home_banners`. */

export type HomeBanner = { image: string; link: string; alt: string };

export const HOME_BANNER_SLOTS = [
  {
    key: 'booking',
    label: 'بانر حجز الموعد',
    where: 'بعد قسم عروض الصيف',
    defaults: { image: '/booking-clinic.png', link: 'https://wa.me/966591640335', alt: 'احجز موعدك الآن' },
  },
  {
    key: 'stories',
    label: 'بانر قصص النجاح',
    where: 'تحت بانر حجز الموعد',
    defaults: {
      image: 'https://cdn.salla.sa/form-builder/Z2xglame49H8jSFFYc1ee3Ne5GVx7jFw9m2w2dfC.webp',
      link: 'https://www.instagram.com/spirit_of_fitnesss',
      alt: 'قصص النجاح',
    },
  },
  {
    key: 'body_goal',
    label: 'بانر هدفك للجسم المثالي',
    where: 'بعد قسم الاشتراكات',
    defaults: {
      image: 'https://cdn.salla.sa/form-builder/8mH1xr0ItDnUFturQGOnSWiB4hTaO1G62w6O5bPn.webp',
      link: 'https://www.instagram.com/spirit_of_fitnesss',
      alt: 'هدفك للجسم المثالي',
    },
  },
  {
    key: 'snacks',
    label: 'بانر سناكس بدون خوف',
    where: 'قبل قسم السناكس',
    defaults: {
      image: 'https://cdn.salla.sa/form-builder/rPhNVi1IUbK2HQFOF5k4DQoWKJw90dgXySKe35BY.jpg',
      link: '/snacks',
      alt: 'سناكس بدون خوف',
    },
  },
] as const satisfies readonly { key: string; label: string; where: string; defaults: HomeBanner }[];

export type HomeBannerKey = (typeof HOME_BANNER_SLOTS)[number]['key'];
export type HomeBanners = Record<HomeBannerKey, HomeBanner>;

/**
 * Saved pictures that carry Tabby's old logo, and the same artwork with the official badge. Both are
 * new files, because browsers and the image cache hold on to the old addresses for weeks. A picture
 * uploaded later from the admin is not listed here, so it shows as it is.
 */
const REDRAWN: Record<string, string> = {
  'https://vbqbyoipboiuzipgnbet.supabase.co/storage/v1/object/public/media/hero/1796100400809-j1pszs.png': '/hero-new-year.png',
  '/fahs.png': '/booking-clinic.png',
};
export const currentArtwork = (image: string): string => REDRAWN[image] ?? image;

/** Saved values over defaults; a slot with no saved image keeps its default. */
export function resolveHomeBanners(saved: unknown): HomeBanners {
  const s = (saved && typeof saved === 'object' ? saved : {}) as Partial<Record<string, Partial<HomeBanner>>>;
  return Object.fromEntries(
    HOME_BANNER_SLOTS.map(({ key, defaults }) => {
      const v = s[key] ?? {};
      return [key, { image: currentArtwork(v.image || defaults.image), link: v.link || defaults.link, alt: v.alt || defaults.alt }];
    }),
  ) as HomeBanners;
}

export const isExternalLink = (href: string) => /^https?:\/\//i.test(href);
