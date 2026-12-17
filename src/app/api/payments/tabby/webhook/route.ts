import { NextResponse, type NextRequest } from 'next/server';
import { settleTabbyPayment, verifyTabbySecret } from '@/lib/tabby';

// Tabby webhook (registered with scripts/tabby-webhook.mjs), so an order is marked paid even
// when the customer closes the tab before coming back. The body is only used for the payment
// id: settleTabbyPayment fetches the payment from Tabby.
export async function POST(request: NextRequest) {
  const secret = process.env.TABBY_WEBHOOK_SECRET;
  if (!secret) {
    console.error('TABBY_WEBHOOK_SECRET is not set');
    return NextResponse.json({ error: 'not configured' }, { status: 500 });
  }
  if (!verifyTabbySecret(request.headers.get('x-auth-key'), secret)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => null) as { id?: string } | null;
  if (typeof body?.id !== 'string') return NextResponse.json({ error: 'missing payment id' }, { status: 400 });

  try {
    const result = await settleTabbyPayment(body.id);
    return NextResponse.json({ received: true, settled: result.ok });
  } catch (e) {
    console.error('Tabby webhook failed', e);
    return NextResponse.json({ error: 'failed' }, { status: 500 }); // Tabby tries again
  }
}
