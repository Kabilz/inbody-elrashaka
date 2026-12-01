export const sar = (value: number | string | null | undefined) => {
  const n = Number(value ?? 0);
  return `${n.toLocaleString('ar-SA', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ر.س`;
};

export const count = (value: number | null | undefined) => Number(value ?? 0).toLocaleString('ar-SA');

export const date = (value?: string | null, withTime = false) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('ar-SA-u-ca-gregory', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  });
};

/** Value for <input type="datetime-local"> */
export const toLocalInput = (value?: string | null) => {
  if (!value) return '';
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export type Tone = 'leaf' | 'amber' | 'danger' | 'info' | 'mute';

export const ORDER_STATUS: Record<string, { label: string; tone: Tone }> = {
  pending: { label: 'بانتظار التأكيد', tone: 'amber' },
  confirmed: { label: 'مؤكد', tone: 'info' },
  processing: { label: 'قيد التجهيز', tone: 'info' },
  shipped: { label: 'تم الشحن', tone: 'info' },
  delivered: { label: 'تم التسليم', tone: 'leaf' },
  cancelled: { label: 'ملغي', tone: 'mute' },
  refunded: { label: 'مسترجع', tone: 'danger' },
};

export const PAYMENT_STATUS: Record<string, { label: string; tone: Tone }> = {
  pending: { label: 'غير مدفوع', tone: 'amber' },
  paid: { label: 'مدفوع', tone: 'leaf' },
  failed: { label: 'فشل الدفع', tone: 'danger' },
  refunded: { label: 'مسترد', tone: 'mute' },
};

export const REVIEW_STATUS: Record<string, { label: string; tone: Tone }> = {
  pending: { label: 'بانتظار المراجعة', tone: 'amber' },
  approved: { label: 'منشور', tone: 'leaf' },
  rejected: { label: 'مرفوض', tone: 'mute' },
};

export const POST_STATUS: Record<string, { label: string; tone: Tone }> = {
  draft: { label: 'مسودة', tone: 'mute' },
  published: { label: 'منشور', tone: 'leaf' },
  scheduled: { label: 'مجدول', tone: 'info' },
};

export const COUPON_TYPE: Record<string, string> = {
  percentage: 'نسبة مئوية',
  fixed: 'مبلغ ثابت',
  free_shipping: 'شحن مجاني',
};

/** Stock band used by the InBody-style readout: under / normal / over. */
export const STOCK_LOW = 10;
export const STOCK_HIGH = 150;
export const stockTone = (qty: number): Tone => (qty <= 0 ? 'danger' : qty < STOCK_LOW ? 'amber' : 'leaf');

export const PAGE_SIZE = 20;
