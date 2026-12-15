'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import AccountOrders from './AccountOrders';
import styles from './Account.module.css';

export default function AccountPage() {
  const router = useRouter();
  const { user, profile, loading, signOut } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login?next=/account');
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <>
        <Header />
        <main className={styles.container}>
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '3px solid var(--border)',
              borderTopColor: 'var(--primary)',
              borderRadius: '50%',
              margin: '0 auto 16px',
              animation: 'spin 0.8s linear infinite'
            }} />
            <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>جاري تحميل بيانات الحساب...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!user) {
    return null;
  }

  const initialLetter = (profile?.firstName?.[0] || profile?.fullName?.[0] || user.email?.[0] || 'U').toUpperCase();

  const handleLogout = async () => {
    await signOut();
    router.push('/');
    router.refresh();
  };

  const formattedDate = user.created_at
    ? new Date(user.created_at).toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'غير متوفر';

  return (
    <>
      <Header />
      <main className={styles.container}>
        {/* Profile Card Header */}
        <div className={styles.profileCard}>
          <div className={styles.profileLeft}>
            <div className={styles.avatar}>{initialLetter}</div>
            <div>
              <h1 className={styles.userName}>{profile?.fullName || 'عضو روح الرشاقة'}</h1>
              <span className={styles.userEmail}>{user.email}</span>
            </div>
          </div>
          <button
            type="button"
            className={styles.logoutBtn}
            onClick={handleLogout}
          >
            <i className="fa-solid fa-arrow-right-from-bracket"></i>
            <span>تسجيل الخروج</span>
          </button>
        </div>

        {/* Keyed by account so switching users never shows the previous one's orders */}
        <AccountOrders key={user.id} userId={user.id} />

        {/* Account Details & Quick Actions */}
        <div className={styles.grid}>
          <div className={styles.sectionCard}>
            <h2 className={styles.sectionTitle}>
              <i className="fa-regular fa-id-card"></i>
              <span>البيانات الشخصية</span>
            </h2>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>الاسم الأول:</span>
              <span className={styles.infoValue}>{profile?.firstName || '—'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>الاسم الأخير:</span>
              <span className={styles.infoValue}>{profile?.lastName || '—'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>البريد الإلكتروني:</span>
              <span className={styles.infoValue} style={{ direction: 'ltr' }}>{user.email}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>رقم الجوال:</span>
              <span className={styles.infoValue} style={{ direction: 'ltr' }}>{profile?.phone || 'غير مسجل'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>العنوان:</span>
              <span className={styles.infoValue}>{profile?.address || 'غير مسجل'}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>تاريخ الانضمام:</span>
              <span className={styles.infoValue}>{formattedDate}</span>
            </div>
          </div>

          <div className={styles.sectionCard}>
            <h2 className={styles.sectionTitle}>
              <i className="fa-solid fa-sliders"></i>
              <span>روابط سريعة</span>
            </h2>
            <div className={styles.quickLinks}>
              <Link href="/cart" className={styles.quickLinkItem}>
                <div className={styles.quickLinkLeft}>
                  <i className="fa-solid fa-basket-shopping"></i>
                  <span>سلة المشتريات</span>
                </div>
                <i className="fa-solid fa-chevron-left" style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}></i>
              </Link>
              <Link href="/new-arrivals" className={styles.quickLinkItem}>
                <div className={styles.quickLinkLeft}>
                  <i className="fa-solid fa-sparkles"></i>
                  <span>أحدث المنتجات</span>
                </div>
                <i className="fa-solid fa-chevron-left" style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}></i>
              </Link>
              <Link href="/reset-password" className={styles.quickLinkItem}>
                <div className={styles.quickLinkLeft}>
                  <i className="fa-solid fa-lock"></i>
                  <span>تغيير كلمة المرور</span>
                </div>
                <i className="fa-solid fa-chevron-left" style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}></i>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
