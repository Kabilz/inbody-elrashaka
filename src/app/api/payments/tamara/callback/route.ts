import { NextResponse, type NextRequest } from 'next/server';
import { adminDb } from '@/lib/adminDb';
import { settleTamaraOrder } from '@/lib/tamara';

// Tamara sends the customer back here. The result in the URL only picks the wording:
// settleTamaraOrder asks Tamara what really happened.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const order = /^\d{1,15}$/.test(params.get('order') ?? '') ? params.get('order')! : null;
  const back = (path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin), 303);
  const retry = (message: string) => back(`/checkout/pay?${order ? `order=${order}&` : ''}error=${encodeURIComponent(message)}`);

  if (!order) return retry('رقم الطلب غير صحيح');
  if (params.get('result') === 'cancel') return retry('ألغيت الدفع عبر تمارا. يمكنك المحاولة مرة أخرى أو اختيار طريقة أخرى.');

  try {
    let id = params.get('orderId');
    if (!id) {
      const { data } = await adminDb().from('orders').select('payment_ref').eq('order_number', Number(order)).eq('payment_method', 'tamara').maybeSingle();
      id = data?.payment_ref ?? '';
    }
    const result = await settleTamaraOrder(id ?? '');
    if (result.ok) return back(`/checkout/success?order=${result.orderNumber}`);
    return retry(result.message);
  } catch (e) {
    console.error('Tamara callback failed', e);
    // The webhook settles it if the payment went through
    return params.get('result') === 'success'
      ? back(`/checkout/success?order=${order}`)
      : retry('لم تكتمل عملية الدفع عبر تمارا، حاول مرة أخرى');
  }
}
