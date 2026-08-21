import React from 'react';
import Link from 'next/link';
import styles from './AuthLayout.module.css';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <Link href="/" className={styles.closeBtn} aria-label="الرجوع للرئيسية" title="الرجوع للرئيسية">
            <i className="fa-solid fa-xmark"></i>
          </Link>
          <div className={styles.titleWrap}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center' }}>
              <img src="/logo.png" alt="روح الرشاقة" style={{ height: '40px', width: 'auto' }} />
            </Link>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
