import { NextResponse, type NextRequest } from 'next/server';
import { settlePayment } from '@/lib/moyasar';

// Moyasar sends the customer back here after the card (3-D Secure) or Apple Pay step,
// with ?id=<payment id>. The status in the URL is ignored; settlePayment asks Moyasar.
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id') ?? '';
  const back = (path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin), 303);

  try {
    const result = await settlePayment(id);
    if (result.ok) return back(`/checkout/success?order=${result.orderNumber}`);
    if (result.orderNumber) {
      return back(`/checkout/pay?order=${result.orderNumber}&error=${encodeURIComponent(result.message)}`);
    }
    return back(`/checkout/pay?error=${encodeURIComponent(result.message)}`);
  } catch (e) {
    console.error('Moyasar callback failed', e);
    return back(`/checkout/pay?error=${encodeURIComponent('تعذر التحقق من الدفع، تواصل معنا إن تم خصم المبلغ')}`);
  }
}
