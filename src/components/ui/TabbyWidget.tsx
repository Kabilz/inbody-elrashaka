'use client';

import { useCallback, useEffect } from 'react';
import Script from 'next/script';
import { TABBY } from '@/lib/startTabby';

type Options = { selector: string; currency: 'SAR'; price: string; lang: 'ar'; source?: 'product' | 'cart'; publicKey: string; merchantCode: string };
declare global {
  interface Window {
    TabbyPromo?: new (options: Options) => unknown;
    TabbyCard?: new (options: Options) => unknown;
  }
}

/** Tabby's own message, so the plans shown are always the account's real ones. */
export default function TabbyWidget({ amount, placement }: { amount: number; placement: 'product' | 'cart' | 'checkout' }) {
  const id = `tabby-${placement}`;
  const render = useCallback(() => {
    const Widget = placement === 'checkout' ? window.TabbyCard : window.TabbyPromo;
    if (!TABBY || !Widget || !(amount > 0)) return;
    new Widget({
      selector: `#${id}`, currency: 'SAR', price: amount.toFixed(2), lang: 'ar', ...TABBY,
      ...(placement === 'checkout' ? {} : { source: placement }),
    });
  }, [amount, id, placement]);
  useEffect(render, [render]);

  if (!TABBY || !(amount > 0)) return null;
  return (
    <>
      <div id={id} />
      <Script src={`https://checkout.tabby.ai/tabby-${placement === 'checkout' ? 'card' : 'promo'}.js`} strategy="afterInteractive" onReady={render} />
    </>
  );
}
