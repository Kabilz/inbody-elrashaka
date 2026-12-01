'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import styles from '../AuthLayout.module.css';

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('يرجى إدخال البريد الإلكتروني');
      return;
    }

    if (!password) {
      setError('يرجى إدخال كلمة المرور');
      return;
    }

    setLoading(true);

    try {
      const { error: signInError } = await signIn(trimmedEmail, password);

      if (signInError) {
        if (signInError.message.toLowerCase().includes('invalid login credentials')) {
          setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
        } else if (signInError.message.toLowerCase().includes('email not confirmed')) {
          setError('يرجى تأكيد بريدك الإلكتروني أولاً عبر الرابط المرسل إليك');
        } else if (signInError.message.toLowerCase().includes('rate limit')) {
          setError('تم تجاوز الحد المسموح من المحاولات، يرجى المحاولة لاحقاً');
        } else {
          setError(signInError.message || 'حدث خطأ أثناء تسجيل الدخول، يرجى المحاولة مرة أخرى');
        }
        setLoading(false);
        return;
      }

      // Successful login
      // Return to where the customer came from (e.g. /checkout), same-site paths only
      const next = new URLSearchParams(window.location.search).get('next');
      router.push(next && next.startsWith('/') && !next.startsWith('//') ? next : '/');
      router.refresh();
    } catch (err: any) {
      setError('تعذر الاتصال بالخادم، يرجى التحقق من اتصال الإنترنت');
      setLoading(false);
    }
  };

  return (
    <>
      <div style={{ marginBottom: '24px' }}>
        <h1 className={styles.title}>تسجيل الدخول</h1>
        <p className={styles.subtitle}>أهلاً بك مجدداً! سجل دخولك لمتابعة طلباتك</p>
      </div>

      {error && (
        <div className={styles.errorAlert} role="alert">
          <i className="fa-solid fa-circle-exclamation"></i>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="login-email">
            البريد الإلكتروني
          </label>
          <div className={styles.inputWrap}>
            <input
              id="login-email"
              type="email"
              className={styles.input}
              placeholder="name@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              required
              autoComplete="email"
              disabled={loading}
              dir="ltr"
              style={{ textAlign: 'right' }}
            />
          </div>
        </div>

        <div className={styles.formGroup}>
          <div className={styles.label}>
            <label htmlFor="login-password">كلمة المرور</label>
            <Link href="/forgot-password" className={styles.labelLink}>
              نسيت كلمة المرور؟
            </Link>
          </div>
          <div className={styles.inputWrap}>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className={`${styles.input} ${styles.inputWithIcon}`}
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              required
              autoComplete="current-password"
              disabled={loading}
              dir="ltr"
              style={{ textAlign: 'right' }}
            />
            <button
              type="button"
              className={styles.inputIconBtn}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              tabIndex={-1}
            >
              <i className={showPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'}></i>
            </button>
          </div>
        </div>

        <div className={styles.checkboxGroup} onClick={() => setRememberMe(!rememberMe)}>
          <input
            type="checkbox"
            id="remember-me"
            className={styles.checkboxInput}
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={loading}
          />
          <label htmlFor="remember-me" className={styles.checkboxLabel}>
            تذكر تسجيل دخولي على هذا الجهاز
          </label>
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? (
            <>
              <span className={styles.spinner}></span>
              <span>جاري تسجيل الدخول...</span>
            </>
          ) : (
            <>
              <span>تسجيل الدخول</span>
              <i className="fa-solid fa-arrow-left"></i>
            </>
          )}
        </button>
      </form>

      <div className={styles.bottomLink}>
        ليس لديك حساب؟ <Link href="/register">إنشاء حساب جديد</Link>
      </div>
    </>
  );
}
