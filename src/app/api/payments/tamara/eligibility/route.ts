import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { tamaraEligible } from '@/lib/tamara';

// Asked before the order is placed, so a customer Tamara would turn down keeps the
// cart and picks another way to pay. Signed-in customers only.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as { amount?: unknown; phone?: unknown } | null;
  const amount = Number(body?.amount);
  if (!(amount > 0) || typeof body?.phone !== 'string') return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  return NextResponse.json({ eligible: await tamaraEligible(amount, body.phone, user.email) });
}
