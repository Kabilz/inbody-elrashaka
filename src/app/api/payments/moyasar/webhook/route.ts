import { NextResponse, type NextRequest } from 'next/server';
import { settlePayment } from '@/lib/moyasar';

// Moyasar webhook (Dashboard → Settings → Webhooks), so an order is marked paid even
// when the customer closes the tab before coming back. The body is only used for the
// payment id: settlePayment fetches the payment from Moyasar with the secret key.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as { secret_token?: string; data?: { id?: string } } | null;
  const expected = process.env.MOYASAR_WEBHOOK_SECRET;
  if (expected && body?.secret_token !== expected) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const id = body?.data?.id;
  if (!id) return NextResponse.json({ error: 'missing payment id' }, { status: 400 });

  try {
    const result = await settlePayment(id);
    return NextResponse.json({ received: true, settled: result.ok });
  } catch (e) {
    console.error('Moyasar webhook failed', e);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
