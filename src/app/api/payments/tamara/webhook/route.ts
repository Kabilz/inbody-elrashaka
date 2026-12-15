import { NextResponse, type NextRequest } from 'next/server';
import { settleTamaraOrder, verifyTamaraToken } from '@/lib/tamara';

// Tamara webhook (Partner Portal → Settings → General Settings → Webhooks), so an order is
// marked paid even when the customer closes the tab before coming back. The body is only
// used for the order id: settleTamaraOrder fetches the order from Tamara.
export async function POST(request: NextRequest) {
  const secret = process.env.TAMARA_NOTIFICATION_KEY;
  if (!secret) {
    console.error('TAMARA_NOTIFICATION_KEY is not set');
    return NextResponse.json({ error: 'not configured' }, { status: 500 });
  }
  const token = request.nextUrl.searchParams.get('tamaraToken')
    ?? request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!verifyTamaraToken(token, secret)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => null) as { order_id?: string } | null;
  if (!body?.order_id) return NextResponse.json({ error: 'missing order id' }, { status: 400 });

  try {
    const result = await settleTamaraOrder(body.order_id);
    return NextResponse.json({ received: true, settled: result.ok });
  } catch (e) {
    console.error('Tamara webhook failed', e);
    return NextResponse.json({ error: 'failed' }, { status: 500 }); // Tamara tries again
  }
}
