/** Public address of the store, used for canonical links, sitemap and social previews. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/$/, '');

export const SITE_NAME = 'روح الرشاقة';
export const SITE_DESCRIPTION =
  'مركز لياقة وتغذية صحية في السعودية: خبراء تغذية، فحص InBody، اشتراكات وأنظمة غذائية، وسناكس صحية.';

/** From the Ministry of Commerce certificate (issued 23/05/2026). */
export const STORE_LEGAL_NAME = 'مؤسسة روح الرشاقة';
export const STORE_COMMERCIAL_REGISTER = '7054433326';
