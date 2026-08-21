'use client';

import React, { useRef, useEffect } from 'react';
import ProductCard from '@/components/ui/ProductCard';
import styles from './ProductSlider.module.css';

interface Product {
  id: number | string;
  title: string;
  image: string;
  currentPrice: number;
  oldPrice?: number;
  discountBadge?: string;
  newBadge?: boolean;
  reviewsCount?: number;
}

interface ProductSliderProps {
  title?: string;
  products: Product[];
  viewAllLink?: string;
}

export default function ProductSlider({ title, products, viewAllLink = '#' }: ProductSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (trackRef.current) {
      trackRef.current.scrollBy({
        left: direction === 'right' ? -280 : 280,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    // In RTL, scrollLeft starts at 0 (rightmost). 
    // We set initial position to the middle set of clones.
    // Each "set" width = total scrollWidth / 3
    const halfWidth = el.scrollWidth / 3;
    el.scrollLeft = -halfWidth; // start from middle copy

    const SPEED = 0.5; // px per frame — smooth & natural
    let animId: number;
    let isPaused = false;

    const step = () => {
      if (!isPaused && el) {
        // Move left visually (RTL: subtract from scrollLeft)
        el.scrollLeft -= SPEED;

        // When we've gone through one full set, loop back silently
        if (el.scrollLeft <= -(halfWidth * 2)) {
          el.scrollLeft = -halfWidth;
        }
        // If user manually scrolled back past start
        if (el.scrollLeft > 0) {
          el.scrollLeft = -halfWidth;
        }
      }
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);

    const pause = () => { isPaused = true; };
    const resume = () => { isPaused = false; };

    el.addEventListener('mouseenter', pause);
    el.addEventListener('mouseleave', resume);
    el.addEventListener('touchstart', pause, { passive: true });
    el.addEventListener('touchend', resume);

    return () => {
      cancelAnimationFrame(animId);
      el.removeEventListener('mouseenter', pause);
      el.removeEventListener('mouseleave', resume);
      el.removeEventListener('touchstart', pause);
      el.removeEventListener('touchend', resume);
    };
  }, []);

  // Triple the products for seamless loop
  const loopedProducts = [...products, ...products, ...products];

  return (
    <section className={styles.section}>
      <div className="container">
        {title && (
          <div className={styles.titleRow}>
            <h2 className={styles.sectionTitle}>{title}</h2>
            <a href={viewAllLink} className={styles.viewAll}>عرض الكل <i className="fa-solid fa-arrow-left"></i></a>
          </div>
        )}

        <div className={styles.sliderWrap}>
          <button className={`${styles.navBtn} ${styles.prevBtn}`} onClick={() => scroll('right')} aria-label="السابق">
            <i className="fa-solid fa-chevron-right"></i>
          </button>

          <div className={styles.track} ref={trackRef}>
            {loopedProducts.map((product, idx) => (
              <div className={styles.slide} key={`${product.id}-${idx}`}>
                <ProductCard {...product} id={product.id.toString()} />
              </div>
            ))}
          </div>

          <button className={`${styles.navBtn} ${styles.nextBtn}`} onClick={() => scroll('left')} aria-label="التالي">
            <i className="fa-solid fa-chevron-left"></i>
          </button>
        </div>
      </div>
    </section>
  );
}
