import { NextResponse, type NextRequest } from 'next/server';
import { settleTabbyPayment } from '@/lib/tabby';
import { TABBY_CANCELLED } from '@/lib/startTabby';

// Tabby sends the customer back here. The result in the URL only picks the wording:
// settleTabbyPayment asks Tabby what really happened.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const order = /^\d{1,15}$/.test(params.get('order') ?? '') ? params.get('order')! : null;
  const back = (path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin), 303);
  const retry = (message: string) => back(`/checkout/pay?${order ? `order=${order}&` : ''}error=${encodeURIComponent(message)}`);

  if (!order) return retry('رقم الطلب غير صحيح');
  if (params.get('result') === 'cancel') return retry(TABBY_CANCELLED);

  try {
    const result = await settleTabbyPayment(params.get('payment_id') ?? '');
    if (result.ok) return back(`/checkout/success?order=${result.orderNumber}`);
    return retry(result.message);
  } catch (e) {
    console.error('Tabby callback failed', e);
    // The webhook settles it if the payment went through
    return params.get('result') === 'success'
      ? back(`/checkout/success?order=${order}`)
      : retry('لم تكتمل عملية الدفع عبر تابي، حاول مرة أخرى');
  }
}
