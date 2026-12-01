import React from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import styles from './InfoPage.module.css';

type Crumb = { label: string; href?: string };

export default function InfoPage({
  title,
  subtitle,
  crumbs = [],
  children,
}: {
  title: string;
  subtitle?: string;
  crumbs?: Crumb[];
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className="container">
          <nav className={styles.breadcrumb} aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            {crumbs.map((c, i) => (
              <React.Fragment key={i}>
                <i className="fa-solid fa-chevron-left" />
                {c.href ? <Link href={c.href}>{c.label}</Link> : <span>{c.label}</span>}
              </React.Fragment>
            ))}
            <i className="fa-solid fa-chevron-left" />
            <span>{title}</span>
          </nav>

          <div className={styles.hero}>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>

          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}

export { styles as infoStyles };
