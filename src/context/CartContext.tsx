'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { ChosenOptions } from '@/lib/productOptions';

export interface CartItem {
  /** Cart line id: the product id, plus the chosen options when there are any. */
  id: string;
  /** Product id; missing on carts saved before options existed (then it is `id`). */
  productId?: string;
  options?: ChosenOptions;
  title: string;
  image: string;
  currentPrice: number;
  oldPrice?: number;
  quantity: number;
}

/** The product a cart line is for. */
export const productIdOf = (item: Pick<CartItem, 'id' | 'productId'>) => item.productId ?? item.id;

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  /** Coupon the customer applied in the cart; carried to the checkout. */
  couponCode: string;
  setCouponCode: (code: string) => void;
  /** Bring prices up to date and drop products that are no longer sold. Keyed by cart line id. */
  syncItems: (current: Record<string, { price: number; oldPrice?: number } | null>) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCodeState] = useState('');

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('elrashaka-cart');
      if (saved) {
        setItems(JSON.parse(saved));
      }
      setCouponCodeState(localStorage.getItem('elrashaka-coupon') || '');
    } catch (e) {
      // ignore
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('elrashaka-cart', JSON.stringify(items));
  }, [items]);

  const addItem = (newItem: Omit<CartItem, 'quantity'>) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === newItem.id);
      if (existing) {
        return prev.map(i =>
          i.id === newItem.id
            ? { ...i, quantity: Math.min(i.quantity + 1, 10) }
            : i
        );
      }
      return [...prev, { ...newItem, quantity: 1 }];
    });
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) {
      removeItem(id);
      return;
    }
    setItems(prev =>
      prev.map(i => (i.id === id ? { ...i, quantity: Math.min(quantity, 10) } : i))
    );
  };

  const setCouponCode = (code: string) => {
    setCouponCodeState(code);
    try {
      if (code) localStorage.setItem('elrashaka-coupon', code);
      else localStorage.removeItem('elrashaka-coupon');
    } catch {
      // storage unavailable: the coupon still applies for this visit
    }
  };

  const syncItems = (current: Record<string, { price: number; oldPrice?: number } | null>) => {
    setItems(prev =>
      prev
        .filter(i => current[i.id] !== null)
        .map(i => (current[i.id] ? { ...i, currentPrice: current[i.id]!.price, oldPrice: current[i.id]!.oldPrice } : i))
    );
  };

  const clearCart = () => {
    setItems([]);
    setCouponCode('');
  };

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.currentPrice * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice, couponCode, setCouponCode, syncItems }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
