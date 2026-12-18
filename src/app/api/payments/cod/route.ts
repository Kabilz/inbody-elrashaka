import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { adminDb } from '@/lib/adminDb';

// The customer could not finish an online payment and pays on delivery instead. Only their own
// order, and only while it is unpaid and untouched by the store. Forgetting the payment reference
// means an abandoned payment page that expires later cannot mark the order as failed; one that
// is paid after all still settles the order.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as { order?: unknown } | null;
  const number = Number(body?.order);
  if (!Number.isSafeInteger(number) || number < 1) return NextResponse.json({ error: 'رقم الطلب غير صحيح' }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'سجّل الدخول لإكمال الطلب' }, { status: 401 });

  const { data, error } = await adminDb().from('orders')
    .update({ payment_method: 'cod', payment_status: 'pending', payment_ref: null, updated_at: new Date().toISOString() })
    .eq('order_number', number).eq('user_id', user.id).eq('status', 'pending').in('payment_status', ['pending', 'failed'])
    .select('id');
  if (error) {
    console.error('Could not switch an order to cash on delivery', error);
    return NextResponse.json({ error: 'تعذر تغيير طريقة الدفع، حاول مرة أخرى' }, { status: 500 });
  }
  if (!data.length) return NextResponse.json({ error: 'لا يمكن تغيير طريقة الدفع لهذا الطلب، راجع طلباتك أو تواصل معنا' }, { status: 409 });
  return NextResponse.json({ ok: true });
}
