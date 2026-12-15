/** Tamara is offered only where its keys are configured. */
export const TAMARA_PUBLIC_KEY = process.env.NEXT_PUBLIC_TAMARA_PUBLIC_KEY;

/** Browser side: opens Tamara's payment page for an order. Returns an error to show, or null while the page is leaving. */
export async function startTamara(orderNumber: number): Promise<string | null> {
  try {
    const res = await fetch('/api/payments/tamara/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order: orderNumber }),
    });
    const data = await res.json() as { url?: string; error?: string };
    if (!data.url) return data.error ?? 'تعذر فتح صفحة تمارا، حاول مرة أخرى';
    window.location.assign(data.url);
    return null;
  } catch {
    return 'تعذر الاتصال بتمارا، تحقق من الإنترنت وحاول مرة أخرى';
  }
}

/** False only when Tamara says it would turn this customer down. */
export async function canUseTamara(amount: number, phone: string): Promise<boolean> {
  try {
    const res = await fetch('/api/payments/tamara/eligibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, phone }),
    });
    return (await res.json() as { eligible?: boolean }).eligible !== false;
  } catch {
    return true;
  }
}
