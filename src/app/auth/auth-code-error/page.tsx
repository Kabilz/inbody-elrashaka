'use client';

import React from 'react';
import Link from 'next/link';

export default function AuthCodeErrorPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#fafafa',
      padding: '20px',
      fontFamily: 'var(--font)'
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '40px',
        maxWidth: '460px',
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
        border: '1px solid #e2e6e4'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: '#fef2f2',
          color: '#ef4444',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.8rem',
          margin: '0 auto 20px'
        }}>
          <i className="fa-solid fa-triangle-exclamation"></i>
        </div>

        <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px' }}>
          رابط التحقق غير صالح أو منتهي الصلاحية
        </h1>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '24px' }}>
          قد يكون الرابط الذي استخدمته قد انتهت صلاحيته أو تم استخدامه بالفعل. يرجى طلب رابط جديد أو تسجيل الدخول.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Link
            href="/login"
            style={{
              padding: '12px 20px',
              background: 'var(--primary)',
              color: '#fff',
              borderRadius: '10px',
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            الذهاب لتسجيل الدخول
          </Link>
          <Link
            href="/forgot-password"
            style={{
              padding: '12px 20px',
              background: 'var(--bg-grey)',
              color: 'var(--text-main)',
              borderRadius: '10px',
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            طلب رابط استعادة جديد
          </Link>
        </div>
      </div>
    </div>
  );
}
