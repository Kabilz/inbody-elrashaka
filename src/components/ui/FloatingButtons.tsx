'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import styles from './FloatingButtons.module.css';

export default function FloatingButtons() {
  const [showScroll, setShowScroll] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScroll(true);
      } else {
        setShowScroll(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isProductPage = pathname?.startsWith('/product/');
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) return null;

  return (
    <>
      <a
        href="https://wa.me/966591640335"
        className={`${styles.waBtn} ${isProductPage ? styles.onProductPage : ''}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل عبر الواتساب"
      >
        <i className="fa-brands fa-whatsapp"></i>
        <span>احجز موعد مجاني</span>
      </a>

      <button
        className={`${styles.scrollBtn} ${showScroll ? styles.visible : ''} ${isProductPage ? styles.onProductPage : ''}`}
        onClick={scrollToTop}
        aria-label="العودة للأعلى"
      >
        <i className="fa-solid fa-arrow-up"></i>
      </button>
    </>
  );
}
