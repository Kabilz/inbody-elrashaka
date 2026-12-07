"use client";

import { useSyncExternalStore } from 'react';

/* ---------- Favourites: kept on this device (no account needed) ---------- */

const FAV_KEY = 'elrashaka-favorites';

export const readFavorites = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
  } catch {
    return [];
  }
};

const writeFavorites = (list: string[]) => {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(list));
  } catch {
    // storage blocked: nothing to remember
  }
  window.dispatchEvent(new Event('favorites-change'));
};

const subscribeFavorites = (cb: () => void) => {
  window.addEventListener('favorites-change', cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener('favorites-change', cb);
    window.removeEventListener('storage', cb);
  };
};

export const toggleFavorite = (productId: string | number) => {
  const id = String(productId);
  const list = readFavorites();
  writeFavorites(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
};

/** Whether the product is a favourite; stays in sync across pages and tabs. */
export const useIsFavorite = (productId: string | number | undefined) =>
  useSyncExternalStore(
    subscribeFavorites,
    () => productId != null && readFavorites().includes(String(productId)),
    () => false,
  );

/* ---------- Share ---------- */

/** Copies text even where the Clipboard API is missing (e.g. plain http). */
const copyText = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the older way
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
};

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

/**
 * Phones get the native share sheet; desktops copy the link
 * (the desktop share dialog is easy to miss and often has nowhere to share to).
 */
export const shareProduct = async (title: string, url: string): Promise<ShareResult> => {
  const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
  if (isTouch && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, url });
      return 'shared';
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return 'cancelled';
      // share sheet unavailable: copy instead
    }
  }
  return (await copyText(url)) ? 'copied' : 'failed';
};

export const shareMessage = (r: ShareResult) =>
  r === 'copied' ? 'تم نسخ رابط المنتج' : r === 'failed' ? 'تعذّر النسخ، انسخ الرابط يدوياً' : '';
