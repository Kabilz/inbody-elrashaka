'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './HeroSlider.module.css';
import SmartImage from '@/components/ui/SmartImage';

const SLIDES = [
  {
    id: 0,
    image: '/hero-image.png',
    title: 'عيادة التغذية',
    desc: 'تواصل معنا: 0591640335',
    btnLink: '/'
  },
];

type HeroSlide = { image: string; title?: string; desc?: string; link?: string };

export default function HeroSlider({ slides }: { slides?: HeroSlide[] }) {
  const SLIDES_LIST = slides?.length
    ? slides.map((s, i) => ({ id: i, image: s.image, title: s.title ?? '', desc: s.desc ?? '', btnLink: s.link || '/' }))
    : SLIDES;
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % SLIDES_LIST.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [SLIDES_LIST.length]);

  const goTo = (idx: number) => {
    setCurrent(idx);
  };

  const prev = () => {
    setCurrent(prev => (prev - 1 + SLIDES_LIST.length) % SLIDES_LIST.length);
  };

  const next = () => {
    setCurrent(prev => (prev + 1) % SLIDES_LIST.length);
  };

  return (
    <section className={styles.hero} aria-label="شرائح الصور">
      <div
        className={styles.track}
        style={{ transform: `translateX(${current * 100}%)` }}
      >
        {SLIDES_LIST.map((slide) => (
          <div key={slide.id} className={styles.slide}>
            <Link href={slide.btnLink || '#'}>
              <SmartImage src={slide.image} alt={slide.title || 'عرض روح الرشاقة'} width={1920} height={700} sizes="100vw" priority={slide.id === 0} style={{ width: '100%', height: 'auto' }} />
            </Link>
          </div>
        ))}
      </div>

      <button className={`${styles.sliderBtn} ${styles.prevBtn}`} onClick={prev} aria-label="السابق">
        <i className="fa-solid fa-chevron-right"></i>
      </button>
      <button className={`${styles.sliderBtn} ${styles.nextBtn}`} onClick={next} aria-label="التالي">
        <i className="fa-solid fa-chevron-left"></i>
      </button>

      <div className={styles.dots} role="tablist">
        {SLIDES_LIST.map((_, idx) => (
          <button
            key={idx}
            className={`${styles.dot} ${idx === current ? styles.dotActive : ''}`}
            onClick={() => goTo(idx)}
            aria-label={`الشريحة ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
