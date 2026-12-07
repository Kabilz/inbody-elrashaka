"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import styles from './ProductCard.module.css';
import QuickViewDrawer from './QuickViewDrawer';
import { useCart } from '@/context/CartContext';
import SmartImage from '@/components/ui/SmartImage';

interface ProductCardProps {
  id?: string;
  title: string;
  image: string;
  currentPrice: number;
  oldPrice?: number;
  newBadge?: boolean;
  reviewsCount?: number;
  inStock?: boolean;
  /** A flavour or size must be picked on the product page first. */
  needsChoice?: boolean;
}

export default function ProductCard({
  id,
  title,
  image,
  currentPrice,
  oldPrice,
  newBadge,
  inStock = true,
  needsChoice = false,
}: ProductCardProps) {
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const productUrl = `/product/${id || '1'}`;

  const openQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsQuickViewOpen(true);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({ id: id || '1', title, image, currentPrice, oldPrice });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <>
      <div className={styles.card}>
        <div className={styles.imgWrap}>
          {newBadge && <span className={`${styles.badge} ${styles.badgeNew}`}>جديد</span>}

          <Link href={productUrl}>
            <SmartImage src={image} alt={title} fill sizes="(max-width: 600px) 50vw, (max-width: 1024px) 33vw, 260px" />
          </Link>

          <button onClick={openQuickView} className={styles.quickView} aria-label="عرض سريع">
            <i className="fa-regular fa-eye"></i>
          </button>
        </div>

        <div className={styles.info}>
          <Link href={productUrl} style={{ textDecoration: 'none' }}>
            <h4 className={styles.title}>{title}</h4>
          </Link>

          <div className={styles.priceWrap}>
            <span className={styles.currentPrice}>{currentPrice} ﷼</span>
            {oldPrice && <span className={styles.oldPrice}>{oldPrice} ﷼</span>}
          </div>
        </div>

        {!inStock ? (
          <button className={styles.atcBtn} disabled style={{ opacity: 0.55, cursor: 'not-allowed' }}>
            نفدت الكمية
          </button>
        ) : needsChoice ? (
          <Link href={productUrl} className={styles.atcBtn} style={{ textDecoration: 'none' }}>
            <i className="fa-solid fa-sliders"></i> اختر النوع
          </Link>
        ) : (
          <button
            className={`${styles.atcBtn} ${added ? styles.atcBtnAdded : ''}`}
            onClick={handleAddToCart}
          >
            {added ? (
              <><i className="fa-solid fa-check" /> تمت الإضافة</>
            ) : (
              <><i className="fa-solid fa-plus"></i> أضف للسلة</>
            )}
          </button>
        )}
      </div>

      {isQuickViewOpen && (
        <QuickViewDrawer
          isOpen={isQuickViewOpen}
          onClose={() => setIsQuickViewOpen(false)}
          product={{ id, title, image, currentPrice, oldPrice }}
        />
      )}
    </>
  );
}
