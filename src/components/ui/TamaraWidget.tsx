'use client';

import { createElement, useEffect } from 'react';
import Script from 'next/script';
import { TAMARA_PUBLIC_KEY } from '@/lib/startTamara';

declare global {
  interface Window {
    tamaraWidgetConfig?: { lang: string; country: string; publicKey: string };
    TamaraWidgetV2?: { refresh: () => void };
  }
}

/** Tamara's own message, so the plans and fees shown are always the account's real ones. */
export default function TamaraWidget({ amount, placement = 'product' }: { amount: number; placement?: 'product' | 'checkout' }) {
  useEffect(() => {
    if (!TAMARA_PUBLIC_KEY) return;
    window.tamaraWidgetConfig = { lang: 'ar', country: 'SA', publicKey: TAMARA_PUBLIC_KEY };
    window.TamaraWidgetV2?.refresh();
  }, [amount]);

  if (!TAMARA_PUBLIC_KEY || !(amount > 0)) return null;
  return (
    <>
      {createElement('tamara-widget', {
        type: 'tamara-summary',
        amount: amount.toFixed(2),
        'inline-type': placement === 'product' ? '2' : '3',
        ...(placement === 'checkout' ? { 'inline-variant': 'text' } : {}),
      })}
      <Script src="https://cdn.tamara.co/widget-v2/tamara-widget.js" strategy="afterInteractive" />
    </>
  );
}
