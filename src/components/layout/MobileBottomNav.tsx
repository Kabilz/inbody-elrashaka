'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './MobileBottomNav.module.css';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function MobileBottomNav() {
  const { totalItems } = useCart();
  const { user } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const pathname = usePathname();

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setIsSearchOpen(false);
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

      {/* Search Overlay */}
      {isSearchOpen && (
        <div className={styles.searchOverlay} onClick={() => setIsSearchOpen(false)}>
          <div className={styles.searchModal} onClick={(e) => e.stopPropagation()}>
            <input 
              type="text" 
              placeholder="ادخل كلمة البحث" 
              className={styles.searchModalInput} 
              autoFocus 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
            />
          </div>
        </div>
      )}
    </div>
  );
}
