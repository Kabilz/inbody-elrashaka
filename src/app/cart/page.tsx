"use client";

import React from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useCart, productIdOf } from '@/context/CartContext';
import { optionsLabel } from '@/lib/productOptions';
import styles from './page.module.css';
import OrderSummary from '@/components/cart/OrderSummary';
import { useOrderQuote } from '@/components/cart/useOrderQuote';
import TabbyWidget from '@/components/ui/TabbyWidget';
import { TabbyBadge } from '@/components/ui/TabbyLabel';
import { TABBY } from '@/lib/startTabby';

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, totalItems } = useCart();
  const total = useOrderQuote().totals?.total ?? 0;

  if (items.length === 0) {
    return (
      <>
        <Header />
        <main className={styles.cartContainer}>
          <div className={styles.emptyCart}>
            <div className={styles.emptyIcon}>
              <i className="fa-solid fa-basket-shopping"></i>
            </div>
            <h2>سلتك فارغة!</h2>
            <p>لم تضف أي منتجات بعد. ابدأ التسوق الآن واستمتع بأفضل العروض.</p>
            <Link href="/" className={styles.shopNowBtn}>
              <i className="fa-solid fa-arrow-right"></i> تصفح المنتجات
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className={styles.cartContainer}>
        <div className={styles.cartHeader}>
          <h1 className={styles.pageTitle}>
            <i className="fa-solid fa-basket-shopping"></i> سلة المشتريات
          </h1>
          <span className={styles.itemCount}>{totalItems} منتج</span>
        </div>

        <div className={styles.cartLayout}>
          {/* Cart Items */}
          <div className={styles.itemsList}>
            {items.map(item => (
              <div key={item.id} className={styles.cartItem}>
                <div className={styles.itemImage}>
                  <img src={item.image} alt={item.title} />
                </div>

                <div className={styles.itemDetails}>
                  <Link href={`/product/${productIdOf(item)}`} className={styles.itemTitle}>
                    {item.title}
                  </Link>
                  {item.options?.length ? (
                    <span style={{ display: 'block', fontSize: '.85rem', color: '#666' }}>{optionsLabel(item.options)}</span>
                  ) : null}
                  <div className={styles.itemPrices}>
                    <span className={styles.itemCurrentPrice}>
                      {item.currentPrice.toLocaleString('ar-EG')} ر.س
                    </span>
                    {item.oldPrice && (
                      <span className={styles.itemOldPrice}>
                        {item.oldPrice.toLocaleString('ar-EG')} ر.س
                      </span>
                    )}
                  </div>

                  <div className={styles.itemActions}>
                    <div className={styles.qtyControl}>
                      <button
                        className={styles.qtyBtn}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        {item.quantity === 1 ? (
                          <i className="fa-solid fa-trash-can"></i>
                        ) : '-'}
                      </button>
                      <span className={styles.qtyValue}>{item.quantity}</span>
                      <button
                        className={`${styles.qtyBtn} ${styles.qtyBtnPlus}`}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <span className={styles.itemSubtotal}>
                      {(item.currentPrice * item.quantity).toLocaleString('ar-EG')} ر.س
                    </span>
                  </div>
                </div>

                <button
                  className={styles.removeBtn}
                  onClick={() => removeItem(item.id)}
                  aria-label="حذف المنتج"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            ))}

            {/* Clear Cart */}
            <button className={styles.clearBtn} onClick={clearCart}>
              <i className="fa-solid fa-trash"></i> إفراغ السلة
            </button>
          </div>

          {/* Order Summary: shipping and coupons from the admin settings */}
          <div>
            <OrderSummary>
              <TabbyWidget amount={total} placement="cart" />
              <div className={styles.paymentBadges} aria-label="وسائل الدفع">
                {TABBY && <TabbyBadge alt="تابي" />}
                <i className="fa-brands fa-cc-apple-pay" style={{ fontSize: '1.6rem' }} aria-label="Apple Pay" />
                <i className="fa-brands fa-cc-visa" style={{ fontSize: '1.6rem' }} aria-label="Visa" />
                <i className="fa-brands fa-cc-mastercard" style={{ fontSize: '1.6rem' }} aria-label="Mastercard" />
                <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>مدى</span>
              </div>

              <Link href="/checkout" className={styles.checkoutBtn}>
                <i className="fa-solid fa-lock"></i> إتمام الطلب
              </Link>

              <Link href="/" className={styles.continueShoppingLink}>
                <i className="fa-solid fa-arrow-right"></i> متابعة التسوق
              </Link>
            </OrderSummary>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
