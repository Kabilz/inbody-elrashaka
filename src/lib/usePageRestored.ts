'use client';

import { useEffect, useRef } from 'react';

/**
 * Runs when the browser's Back button brings this page back exactly as it was left, for
 * example a button still saying "opening…" after the customer returned from a payment page.
 */
export function usePageRestored(onRestored: () => void) {
  const latest = useRef(onRestored);
  useEffect(() => { latest.current = onRestored; });
  useEffect(() => {
    const listen = (e: PageTransitionEvent) => { if (e.persisted) latest.current(); };
    window.addEventListener('pageshow', listen);
    return () => window.removeEventListener('pageshow', listen);
  }, []);
}
