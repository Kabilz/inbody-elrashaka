/** Tabby is offered only where its keys are configured; a test key never shows on the live site. */
const key = process.env.NEXT_PUBLIC_TABBY_PUBLIC_KEY;
const merchantCode = process.env.NEXT_PUBLIC_TABBY_MERCHANT_CODE;
export const TABBY = key && merchantCode && !(key.startsWith('pk_test_') && process.env.NEXT_PUBLIC_VERCEL_ENV === 'production')
  ? { publicKey: key, merchantCode }
  : null;

// Names and messages are the ones Tabby requires
export const TABBY_NAME = 'ادفع لاحقًا مع تابي';
/** Tabby's wording for Saudi Arabia, as printed on its own Arabic banners. Required wherever its plans are mentioned. */
export const TABBY_DISCLAIMER = 'متوافق مع أحكام الشريعة. تختلف أهلية العملاء والرسوم ونسبة الفائدة السنوية حسب خطة الدفع، ويتم عرضها في صفحة الدفع. تطبق الشروط والأحكام. شركة تابي للتمويل، شركة مساهمة مقفلة، خاضعة لرقابة وإشراف البنك المركزي السعودي. للاتصال: \u2066800\u00a0111\u00a00999\u2069.';
export const TABBY_CANCELLED = 'لقد ألغيت الدفعة. فضلاً حاول مجددًا أو اختر طريقة دفع أخرى.';
export const TABBY_REFUSAL = {
  not_available: 'نأسف، تابي غير قادرة على الموافقة على هذه العملية. الرجاء استخدام طريقة دفع أخرى.',
  order_amount_too_high: 'قيمة الطلب تفوق الحد الأقصى المسموح به حاليًا مع تابي. يُرجى تخفيض قيمة السلة أو استخدام وسيلة دفع أخرى.',
  order_amount_too_low: 'قيمة الطلب أقل من الحد الأدنى المطلوب لاستخدام خدمة تابي. يُرجى زيادة قيمة الطلب أو استخدام وسيلة دفع أخرى.',
} as const;
export type TabbyRefusal = keyof typeof TABBY_REFUSAL;

/** Browser side: opens Tabby's payment page for an order. Returns an error to show, or null while the page is leaving. */
export async function startTabby(orderNumber: number): Promise<string | null> {
  try {
    const res = await fetch('/api/payments/tabby/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order: orderNumber }),
    });
    const data = await res.json() as { url?: string; error?: string };
    if (!data.url) return data.error ?? 'تعذر فتح صفحة تابي، حاول مرة أخرى';
    window.location.assign(data.url);
    return null;
  } catch {
    return 'تعذر الاتصال بتابي، تحقق من الإنترنت وحاول مرة أخرى';
  }
}

/** The reason Tabby would turn this customer down, or null when it would not (or cannot say). */
export async function tabbyRefusalFor(amount: number, phone: string): Promise<TabbyRefusal | null> {
  try {
    const res = await fetch('/api/payments/tabby/eligibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, phone }),
    });
    return (await res.json() as { refusal?: TabbyRefusal | null }).refusal ?? null;
  } catch {
    return null;
  }
}

const PENDING = 'tabby_order';
/** The cart belongs to this order until it is paid. */
export function rememberTabbyOrder(orderNumber: number) {
  try { sessionStorage.setItem(PENDING, String(orderNumber)); } catch { /* storage is off: the cart just stays full */ }
}
/** True once, when the order is the one remembered above. */
export function takeTabbyOrder(orderNumber: number): boolean {
  try {
    if (sessionStorage.getItem(PENDING) !== String(orderNumber)) return false;
    sessionStorage.removeItem(PENDING);
    return true;
  } catch {
    return false;
  }
}
