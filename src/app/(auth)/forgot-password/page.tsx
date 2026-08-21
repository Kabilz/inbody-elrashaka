'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import styles from '../AuthLayout.module.css';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);
  const [resendStatus, setResendStatus] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('يرجى إدخال البريد الإلكتروني');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('يرجى إدخال بريد إلكتروني صالح');
      return;
    }

    setLoading(true);

    try {
      const { error: resetErr } = await resetPassword(trimmedEmail);

      if (resetErr) {
        setError(resetErr.message || 'حدث خطأ أثناء إرسال الرابط، يرجى المحاولة لاحقاً');
        setLoading(false);
        return;
      }

      setIsSubmittedSuccess(true);
      setLoading(false);
    } catch (err: any) {
      setError('تعذر الاتصال بالخادم، يرجى التحقق من اتصال الإنترنت');
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendStatus('جاري إعادة الإرسال...');
    try {
      const { error: resendErr } = await resetPassword(email.trim());
      if (resendErr) {
        setResendStatus('حدث خطأ، يرجى الانتظار قليلاً');
      } else {
        setResendStatus('تم إرسال رابط جديد بنجاح إلى بريدك الإلكتروني!');
      }
    } catch {
      setResendStatus('حدث خطأ، يرجى المحاولة لاحقاً');
    }
  };

  if (isSubmittedSuccess) {
    return (
      <div className={styles.confirmationBox}>
        <div className={styles.emailIconBig}>
          <i className="fa-solid fa-key"></i>
        </div>

        <h1 className={styles.confirmationTitle}>تم إرسال رابط الاستعادة</h1>

        <p className={styles.confirmationText}>
          لقد أرسلنا رابط إعادة تعيين كلمة المرور إلى:
        </p>

        <div className={styles.emailBadge}>
          {email}
        </div>

        <p className={styles.confirmationText}>
          يرجى فتح بريدك الإلكتروني والضغط على الرابط المرفق لإعادة تعيين كلمة المرور الخاصة بحسابك.
        </p>

        {resendStatus && (
          <div className={styles.successAlert} style={{ marginTop: '12px', justifyContent: 'center' }}>
            <i className="fa-solid fa-circle-check"></i>
            <span>{resendStatus}</span>
          </div>
        )}

        <button
          type="button"
          className={styles.resendBtn}
          onClick={handleResend}
        >
          <i className="fa-solid fa-rotate-right"></i>
          لم يصلك الرابط؟ اضغط لإعادة الإرسال
        </button>

        <div className={styles.bottomLink} style={{ marginTop: '24px' }}>
          <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
            الرجوع لتسجيل الدخول
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ marginBottom: '24px' }}>
        <h1 className={styles.title}>استعادة كلمة المرور</h1>
        <p className={styles.subtitle}>
          أدخل بريدك الإلكتروني المسجل وسنرسل لك رابطاً لإعادة تعيين كلمة المرور
        </p>
      </div>

      {error && (
        <div className={styles.errorAlert} role="alert">
          <i className="fa-solid fa-circle-exclamation"></i>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="forgot-email">
            البريد الإلكتروني
          </label>
          <div className={styles.inputWrap}>
            <input
              id="forgot-email"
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

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? (
            <>
              <span className={styles.spinner}></span>
              <span>جاري إرسال الرابط...</span>
            </>
          ) : (
            <>
              <span>إرسال رابط الاستعادة</span>
              <i className="fa-regular fa-paper-plane"></i>
            </>
          )}
        </button>
      </form>

      <div className={styles.bottomLink}>
        تذكرت كلمة المرور؟ <Link href="/login">تسجيل الدخول</Link>
      </div>
    </>
  );
}
