'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import styles from '../AuthLayout.module.css';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { updatePassword } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!password) {
      setError('يرجى إدخال كلمة المرور الجديدة');
      return;
    }

    if (password.length < 6) {
      setError('يجب ألا تقل كلمة المرور عن 6 أحرف');
      return;
    }

    if (password !== confirmPassword) {
      setError('كلمات المرور غير متطابقة');
      return;
    }

    setLoading(true);

    try {
      const { error: updateErr } = await updatePassword(password);

      if (updateErr) {
        setError(updateErr.message || 'فشل تحديث كلمة المرور، يرجى طلب رابط جديد');
        setLoading(false);
        return;
      }

      setIsSuccess(true);
      setLoading(false);
    } catch (err: any) {
      setError('تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً');
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className={styles.confirmationBox}>
        <div className={styles.emailIconBig} style={{ background: '#f0fdf4', color: '#16a34a', borderColor: '#bbf7d0' }}>
          <i className="fa-solid fa-check"></i>
        </div>

        <h1 className={styles.confirmationTitle}>تم تغيير كلمة المرور بنجاح</h1>

        <p className={styles.confirmationText}>
          تم تحديث كلمة المرور الخاصة بحسابك بنجاح. يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة.
        </p>

        <button
          type="button"
          className={styles.submitBtn}
          onClick={() => router.push('/login')}
          style={{ marginTop: '20px' }}
        >
          <span>تسجيل الدخول الآن</span>
          <i className="fa-solid fa-arrow-left"></i>
        </button>
      </div>
    );
  }

  return (
    <>
      <div style={{ marginBottom: '24px' }}>
        <h1 className={styles.title}>تعيين كلمة المرور الجديدة</h1>
        <p className={styles.subtitle}>أدخل كلمة المرور الجديدة لحسابك</p>
      </div>

      {error && (
        <div className={styles.errorAlert} role="alert">
          <i className="fa-solid fa-circle-exclamation"></i>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="new-password">
            كلمة المرور الجديدة
          </label>
          <div className={styles.inputWrap}>
            <input
              id="new-password"
              type={showPassword ? 'text' : 'password'}
              className={`${styles.input} ${styles.inputWithIcon}`}
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              required
              autoComplete="new-password"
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

        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="confirm-new-password">
            تأكيد كلمة المرور الجديدة
          </label>
          <div className={styles.inputWrap}>
            <input
              id="confirm-new-password"
              type={showConfirmPassword ? 'text' : 'password'}
              className={`${styles.input} ${styles.inputWithIcon}`}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError('');
              }}
              required
              autoComplete="new-password"
              disabled={loading}
              dir="ltr"
              style={{ textAlign: 'right' }}
            />
            <button
              type="button"
              className={styles.inputIconBtn}
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              tabIndex={-1}
            >
              <i className={showConfirmPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'}></i>
            </button>
          </div>
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? (
            <>
              <span className={styles.spinner}></span>
              <span>جاري الحفظ...</span>
            </>
          ) : (
            <>
              <span>حفظ كلمة المرور</span>
              <i className="fa-solid fa-check"></i>
            </>
          )}
        </button>
      </form>

      <div className={styles.bottomLink}>
        الرجوع إلى <Link href="/login">تسجيل الدخول</Link>
      </div>
    </>
  );
}
