import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { tabbyRefusal } from '@/lib/tabby';

// Asked while the customer fills in the checkout form, so one Tabby would turn down sees
// why and picks another way to pay. Signed-in customers only.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as { amount?: unknown; phone?: unknown } | null;
  const amount = Number(body?.amount);
  if (!(amount > 0) || typeof body?.phone !== 'string') return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  return NextResponse.json({ refusal: await tabbyRefusal(amount, body.phone, user.email) });
}
