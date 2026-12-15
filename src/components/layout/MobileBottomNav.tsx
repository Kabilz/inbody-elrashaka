'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './MobileBottomNav.module.css';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import type { NavCategory } from '@/lib/categoryLinks';

/** Category chips shown before the "+N" chip that reveals the rest. */
const CHIP_LIMIT = 5;

export default function MobileBottomNav() {
  const { totalItems } = useCart();
  const { user } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const pathname = usePathname();

  const [categories, setCategories] = useState<NavCategory[]>([]);
  const [suggestions, setSuggestions] = useState<{ id: string; name: string }[]>([]);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const loadedRef = useRef(false);

  const closeSearch = () => {
    setIsSearchOpen(false);
    setShowAllCategories(false);
  };

  // Load the shortcuts the first time the search screen opens
  useEffect(() => {
    if (!isSearchOpen || loadedRef.current) return;
    loadedRef.current = true;
    const getJson = (url: string) => fetch(url, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    getJson('/api/nav').then((list) => { if (Array.isArray(list)) setCategories(list); });
    getJson('/api/search-suggestions').then((list) => { if (Array.isArray(list)) setSuggestions(list); });
  }, [isSearchOpen]);

  // While open: Escape closes it, and the page behind does not scroll
  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeSearch(); };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [isSearchOpen]);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      closeSearch();
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  if (pathname?.startsWith('/admin')) return null;

  return (
    <div className={styles.bottomNav}>
      <Link href="/" className={styles.navItem}>
        <i className="fa-solid fa-house"></i>
        <span>الرئيسية</span>
      </Link>
      <Link href="/search?q=" className={styles.navItem}>
        <i className="fa-solid fa-list-ul"></i>
        <span>التصنيفات</span>
      </Link>
      <Link href="/cart" className={styles.navItem}>
        <div className={styles.iconWrapper}>
          <i className="fa-solid fa-basket-shopping"></i>
          {totalItems > 0 && (
            <span className={styles.cartCount}>{totalItems > 9 ? '9+' : totalItems}</span>
          )}
        </div>
        <span>السلة</span>
      </Link>
      <Link href={user ? '/account' : '/login'} className={styles.navItem}>
        <i className={user ? "fa-solid fa-user-check" : "fa-regular fa-user"}></i>
        <span>{user ? 'حسابي' : 'تسجيل الدخول'}</span>
      </Link>
      <button className={styles.navItem} onClick={() => setIsSearchOpen(true)}>
        <i className="fa-solid fa-magnifying-glass"></i>
        <span>بحث</span>
      </button>

      {/* Search screen: the box, category shortcuts, and suggested products */}
      {isSearchOpen && (
        <div className={styles.searchScreen} role="dialog" aria-modal="true" aria-label="بحث">
          <div className={styles.searchBar}>
            <input
              type="search"
              enterKeyHint="search"
              placeholder="بحث"
              aria-label="كلمة البحث"
              className={styles.searchInput}
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
            />
            <button type="button" className={styles.searchBack} onClick={closeSearch} aria-label="إغلاق البحث">
              <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
            </button>
          </div>

          <div className={styles.searchBody}>
            {categories.length > 0 && (
              <section>
                <h2 className={styles.searchHeading}>التصنيفات الأكثر بحثاً</h2>
                <div className={styles.chips}>
                  {(showAllCategories ? categories : categories.slice(0, CHIP_LIMIT)).map((c) => (
                    <Link key={c.slug} href={c.href} className={styles.chip} onClick={closeSearch}>
                      {c.name}
                    </Link>
                  ))}
                  {!showAllCategories && categories.length > CHIP_LIMIT && (
                    <button
                      type="button"
                      className={styles.chip}
                      onClick={() => setShowAllCategories(true)}
                      aria-label={`عرض ${categories.length - CHIP_LIMIT} تصنيفات أخرى`}
                    >
                      {categories.length - CHIP_LIMIT}+
                    </button>
                  )}
                </div>
              </section>
            )}

            {suggestions.length > 0 && (
              <section>
                <h2 className={styles.searchHeading}>الأكثر بحثاً</h2>
                <ul className={styles.suggestions}>
                  {suggestions.map((p) => (
                    <li key={p.id}>
                      <Link href={`/product/${p.id}`} className={styles.suggestion} onClick={closeSearch}>
                        <span>{p.name}</span>
                        <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
