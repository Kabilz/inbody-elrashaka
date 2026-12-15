'use client';

import React, { useEffect, useState, useRef } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './Header.module.css';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { FALLBACK_NAV, type NavCategory } from '@/lib/categoryLinks';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const { totalItems } = useCart();
  const { user, profile, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const userMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setIsMobileMenuOpen(false);
  // Show the drawer now (not on a later render) so its close button can take focus straight away
  const openMenu = () => {
    flushSync(() => setIsMobileMenuOpen(true));
    menuCloseRef.current?.focus();
  };

  // Side menu: Esc closes it, focus moves in and back, the page behind stays put
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const opener = menuButtonRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, [isMobileMenuOpen]);

  // A nav link is current on its own page and on pages beneath it (e.g. /blog/some-post).
  // Categories managed in the admin (cached endpoint, refreshed on every category save).
  const [navCategories, setNavCategories] = useState<NavCategory[]>(FALLBACK_NAV);
  useEffect(() => {
    let alive = true;
    // no-cache: always ask the server (a fast cached hit), never reuse a stale browser copy
    fetch('/api/nav', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((list: NavCategory[] | null) => {
        if (alive && Array.isArray(list) && list.length) setNavCategories(list);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const isCurrent = (href: string) =>
    href === '#' ? false : href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  // Close user dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Load theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const nextTheme = !prev;
      if (nextTheme) {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
      }
      return nextTheme;
    });
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setIsSearchOpen(false);
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await signOut();
    router.push('/');
    router.refresh();
  };

  const userDisplayName = profile?.firstName || profile?.fullName || user?.email?.split('@')[0] || 'حسابي';
  const initialLetter = (profile?.firstName?.[0] || profile?.fullName?.[0] || user?.email?.[0] || 'U').toUpperCase();

  return (
    <>
      <header
        className={styles.header}
        style={{ boxShadow: isScrolled ? '0 2px 16px rgba(0,0,0,.1)' : '0 1px 0 var(--border)' }}
      >
        <div className="container">
          <nav className={styles.topNav}>
            <div className={styles.navLeft}>
              <button
                ref={menuButtonRef}
                className={styles.iconBtn}
                aria-label="فتح القائمة"
                aria-expanded={isMobileMenuOpen}
                aria-controls="site-menu"
                onClick={openMenu}
              >
                <i className="fa-solid fa-bars-staggered" />
              </button>

              <button
                className={styles.iconBtn}
                aria-label="تبديل المظهر"
                title={isDarkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}
                onClick={toggleTheme}
              >
                <i className={isDarkMode ? 'fa-regular fa-sun' : 'fa-regular fa-moon'} />
              </button>

              <div className={styles.headerContact}>
                <a href="tel:0591640335">
                  <i className="fa-solid fa-phone" /> 0591640335
                </a>
              </div>
            </div>

            <div className={styles.navCenter}>
              <Link href="/" className={styles.navLogo}>
                <img src="/logo.png" alt="روح الرشاقة" />
              </Link>
            </div>

            <div className={styles.navRight}>
              {/* Mobile Profile Link */}
              <Link
                href={user ? '/account' : '/login'}
                className={`${styles.iconBtn} ${styles.mobileOnlyBtn}`}
                aria-label={user ? 'حسابي' : 'تسجيل الدخول'}
                title={user ? 'حسابي' : 'تسجيل الدخول'}
              >
                {user ? (
                  <div className={styles.userAvatarSm} style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}>
                    {initialLetter}
                  </div>
                ) : (
                  <i className="fa-regular fa-user" />
                )}
              </Link>

              <button
                className={`${styles.iconBtn} ${styles.desktopOnlyBtn}`}
                aria-label="بحث"
                title="بحث"
                onClick={() => setIsSearchOpen(true)}
              >
                <i className="fa-solid fa-magnifying-glass" />
              </button>

              <Link href="/cart" className={styles.iconBtn} aria-label="السلة" title="سلة التسوق">
                <i className="fa-solid fa-basket-shopping" />
                {totalItems > 0 && (
                  <span className={styles.cartCount}>{totalItems > 9 ? '9+' : totalItems}</span>
                )}
              </Link>

              {/* Desktop Auth Button / User Dropdown */}
              {user ? (
                <div className={`${styles.userMenuWrap} ${styles.desktopOnlyBtn}`} ref={userMenuRef}>
                  <button
                    type="button"
                    className={styles.userMenuBtn}
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    aria-expanded={isUserMenuOpen}
                  >
                    <div className={styles.userAvatarSm}>{initialLetter}</div>
                    <span>{userDisplayName}</span>
                    <i className={`fa-solid fa-chevron-${isUserMenuOpen ? 'up' : 'down'}`} style={{ fontSize: '0.75rem', opacity: 0.7 }}></i>
                  </button>

                  {isUserMenuOpen && (
                    <div className={styles.userDropdown}>
                      <div className={styles.dropdownHeader}>
                        <div className={styles.dropdownName}>{profile?.fullName || user.email}</div>
                        <div className={styles.dropdownEmail}>{user.email}</div>
                      </div>
                      <Link
                        href="/account"
                        className={styles.dropdownItem}
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <i className="fa-regular fa-user"></i>
                        <span>حسابي الشخصي</span>
                      </Link>
                      <Link
                        href="/cart"
                        className={styles.dropdownItem}
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <i className="fa-solid fa-basket-shopping"></i>
                        <span>سلة المشتريات ({totalItems})</span>
                      </Link>
                      <button
                        type="button"
                        className={`${styles.dropdownItem} ${styles.dropdownItemLogout}`}
                        onClick={handleLogout}
                      >
                        <i className="fa-solid fa-arrow-right-from-bracket"></i>
                        <span>تسجيل الخروج</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login" className={`${styles.loginBtn} ${styles.desktopOnlyBtn}`}>
                  <i className="fa-regular fa-user" />
                  <span className={styles.btnText}>تسجيل الدخول</span>
                </Link>
              )}
            </div>
          </nav>
        </div>

      </header>

      {/* Side menu (every screen size): all categories and pages, however many there are */}
      <div className={`${styles.mobileMenuOverlay} ${isMobileMenuOpen ? styles.mobileMenuOpen : ''}`} inert={!isMobileMenuOpen}>
        <div className={styles.mobileMenuClose} onClick={closeMenu} aria-hidden="true"></div>
        <div id="site-menu" className={styles.mobileMenuContent} role="dialog" aria-modal="true" aria-labelledby="site-menu-title">
          <div className={styles.menuHead}>
            <h2 id="site-menu-title" className={styles.menuTitle}>القائمة الرئيسية</h2>
            <button ref={menuCloseRef} type="button" className={styles.redCloseBtn} onClick={closeMenu} aria-label="إغلاق القائمة">
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>

          <nav className={styles.mobileMenuLinks} aria-label="أقسام المتجر">
            {user ? (
              <div style={{ padding: '16px 24px', background: 'var(--primary-pale)', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--primary-dark)', fontSize: '1.05rem' }}>{profile?.fullName || 'عضو روح الرشاقة'}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', direction: 'ltr', textAlign: 'right' }}>{user.email}</div>
              </div>
            ) : null}

            <Link href="/" onClick={closeMenu} aria-current={isCurrent('/') ? 'page' : undefined}>الرئيسية</Link>

            <div className={styles.menuGroupLabel}>الأقسام</div>
            {navCategories.map((c) => (
              <Link key={c.slug} href={c.href} onClick={closeMenu} aria-current={isCurrent(c.href) ? 'page' : undefined}>
                {c.name}
                <i className="fa-solid fa-chevron-left" aria-hidden="true" style={{ fontSize: '.75rem', opacity: 0.45 }}></i>
              </Link>
            ))}

            <div className={styles.menuGroupLabel}>المتجر</div>
            {([
              ['/brands', 'الماركات التجارية'],
              ['/blog', 'المدونة'],
              ['/about', 'من نحن'],
              ['/contact', 'تواصل معنا'],
            ] as const).map(([href, label]) => (
              <Link key={href} href={href} onClick={closeMenu} aria-current={isCurrent(href) ? 'page' : undefined}>
                {label}
              </Link>
            ))}

            {user ? (
              <>
                <Link href="/account" onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--primary)', fontWeight: 800 }}>
                  <i className="fa-regular fa-user" style={{ marginLeft: '8px' }}></i>
                  حسابي الشخصي
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleLogout();
                  }}
                  style={{
                    padding: '16px 24px',
                    fontSize: '1rem',
                    fontWeight: 800,
                    color: '#dc2626',
                    textAlign: 'right',
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    borderBottom: '1px solid rgba(0,0,0,0.05)'
                  }}
                >
                  <i className="fa-solid fa-arrow-right-from-bracket"></i>
                  تسجيل الخروج
                </button>
              </>
            ) : (
              <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--primary)', fontWeight: 800 }}>
                <i className="fa-regular fa-user" style={{ marginLeft: '8px' }}></i>
                تسجيل الدخول / حساب جديد
              </Link>
            )}
          </nav>
        </div>
      </div>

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
    </>
  );
}
