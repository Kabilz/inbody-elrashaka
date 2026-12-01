'use client';

import { TESTIMONIALS } from '@/components/sections/TestimonialsSlider';
import s from '@/components/layout/InfoPage.module.css';

export default function TestimonialsGrid() {
  return (
    <div className={s.grid}>
      {TESTIMONIALS.map((t, i) => (
        <figure key={i} className={s.tile} style={{ margin: 0 }}>
          <span className={s.tileIcon}>
            <i className={`fa-solid ${t.gender === 'female' ? 'fa-user-tie' : 'fa-user'}`} />
          </span>
          <div style={{ color: 'var(--gold)' }} aria-label={`${t.rating} من 5`}>
            {[...Array(5)].map((_, j) => (
              <i key={j} className={j < t.rating ? 'fa-solid fa-star' : 'fa-regular fa-star'} />
            ))}
          </div>
          <blockquote style={{ margin: 0 }}><p>{t.text}</p></blockquote>
          <figcaption><h3>{t.name}</h3></figcaption>
        </figure>
      ))}
    </div>
  );
}
