"use client";

import React from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';
import styles from './page.module.css';

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, totalItems, totalPrice } = useCart();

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
                  <Link href={`/product/${item.id}`} className={styles.itemTitle}>
                    {item.title}
                  </Link>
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

          {/* Order Summary */}
          <div className={styles.orderSummary}>
            <h3 className={styles.summaryTitle}>ملخص الطلب</h3>

            <div className={styles.summaryRow}>
              <span>المجموع الجزئي</span>
              <span>{totalPrice.toLocaleString('ar-EG')} ر.س</span>
            </div>
            <div className={styles.summaryRow}>
              <span>الشحن</span>
              <span className={styles.freeShipping}>مجاني</span>
            </div>
            <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
              <span>الإجمالي</span>
              <span>{totalPrice.toLocaleString('ar-EG')} ر.س</span>
            </div>

            <div className={styles.paymentBadges}>
              <div className={styles.tabbyBox}>tabby</div>
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/b/b5/Apple_Pay_logo.png"
                alt="Apple Pay"
                style={{height: '18px'}}
              />
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/0/04/Visa.svg"
                alt="Visa"
                style={{height: '18px'}}
              />
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/d/d7/Mada_logo.png"
                alt="Mada"
                style={{height: '18px'}}
              />
            </div>

            <button className={styles.checkoutBtn}>
              <i className="fa-solid fa-lock"></i> إتمام الطلب
            </button>

            <Link href="/" className={styles.continueShoppingLink}>
              <i className="fa-solid fa-arrow-right"></i> متابعة التسوق
            </Link>

            {/* Tamara/Tabby Note */}
            <div className={styles.bnplNote}>
              <i className="fa-solid fa-circle-info"></i>
              يمكنك الدفع على <b>4 أقساط</b> بدون فوائد عبر تمارا أو تابي
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
