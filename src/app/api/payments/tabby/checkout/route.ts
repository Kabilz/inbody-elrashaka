import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { startTabbyCheckout } from '@/lib/tabby';

// Opens a Tabby payment page for an order the customer has just placed (or is retrying)
// and answers with its address. The amount is read from the saved order.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as { order?: unknown } | null;
  const number = Number(body?.order);
  if (!Number.isSafeInteger(number) || number < 1) return NextResponse.json({ error: 'رقم الطلب غير صحيح' }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'سجّل الدخول لإكمال الدفع' }, { status: 401 });

  try {
    const result = await startTabbyCheckout(number, { id: user.id, email: user.email, createdAt: user.created_at }, request.nextUrl.origin);
    return NextResponse.json(result, { status: 'url' in result ? 200 : 409 });
  } catch (e) {
    console.error('Could not open Tabby checkout', e);
    return NextResponse.json({ error: 'تعذر فتح صفحة تابي، حاول مرة أخرى أو ادفع بالبطاقة' }, { status: 502 });
  }
}
