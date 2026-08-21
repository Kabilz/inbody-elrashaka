'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import styles from '../AuthLayout.module.css';

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneCountryCode, setPhoneCountryCode] = useState('+966');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);
  const [resendStatus, setResendStatus] = useState('');

  // Password strength calculation
  const passwordStrength = useMemo(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) || /[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 2) return 1; // Weak
    if (score <= 3) return 2; // Medium
    return 3; // Strong
  }, [password]);

  const strengthColor = useMemo(() => {
    if (passwordStrength === 1) return '#ef4444'; // Red
    if (passwordStrength === 2) return '#f59e0b'; // Orange
    if (passwordStrength === 3) return '#10b981'; // Green
    return 'transparent';
  }, [passwordStrength]);

  const strengthText = useMemo(() => {
    if (!password) return '';
    if (passwordStrength === 1) return 'ضعيفة (يفضل 8 أحرف وأرقام)';
    if (passwordStrength === 2) return 'متوسطة';
    return 'قوية وممتازة';
  }, [password, passwordStrength]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!firstName.trim()) {
      setError('يرجى إدخال الاسم الأول');
      return;
    }

    if (!lastName.trim()) {
      setError('يرجى إدخال الاسم الأخير');
      return;
    }

    if (!email.trim()) {
      setError('يرجى إدخال البريد الإلكتروني');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('يرجى إدخال بريد إلكتروني صالح');
      return;
    }

    if (!password) {
      setError('يرجى إدخال كلمة المرور');
      return;
    }

    if (password.length < 6) {
      setError('يجب ألا تقل كلمة المرور عن 6 أحرف أو أرقام');
      return;
    }

    if (password !== confirmPassword) {
      setError('كلمة المرور وتأكيد كلمة المرور غير متطابقتين');
      return;
    }

    if (!agreeTerms) {
      setError('يرجى الموافقة على الشروط وسياسة الخصوصية للمتابعة');
      return;
    }

    setLoading(true);

    try {
      const fullPhone = phoneNumber.trim() ? `${phoneCountryCode} ${phoneNumber.trim()}` : '';
      // @ts-ignore
      const { error: signUpError, data } = await signUp(email.trim(), password, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: fullPhone,
        address: address.trim(),
      } as any);

      if (signUpError) {
        if (signUpError.message.toLowerCase().includes('already registered') || signUpError.message.toLowerCase().includes('user already exists')) {
          setError('هذا البريد الإلكتروني مسجل بالفعل، يمكنك تسجيل الدخول مباشرة');
        } else if (signUpError.message.toLowerCase().includes('password')) {
          setError('كلمة المرور ضعيفة، يرجى اختيار كلمة مرور أقوى');
        } else {
          setError(signUpError.message || 'حدث خطأ أثناء التسجيل، يرجى المحاولة مرة أخرى');
        }
        setLoading(false);
        return;
      }

      // Check if email confirmation is required or user is logged in
      if (data?.session) {
        // Auto-confirmed, redirect immediately
        router.push('/');
        router.refresh();
      } else {
        // Confirmation email sent
        setIsSubmittedSuccess(true);
        setLoading(false);
      }
    } catch (err: any) {
      setError('تعذر الاتصال بالخادم، يرجى التحقق من اتصال الإنترنت والمحاولة لاحقاً');
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    setResendStatus('جاري إعادة الإرسال...');
    try {
      const fullPhone = phoneNumber.trim() ? `${phoneCountryCode} ${phoneNumber.trim()}` : '';
      const { error: resendErr } = await signUp(email.trim(), password, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: fullPhone,
      });
      if (resendErr) {
        setResendStatus('حدث خطأ، يرجى الانتظار قليلاً قبل المحاولة مجدداً');
      } else {
        setResendStatus('تم إرسال رابط تأكيد جديد إلى بريدك الإلكتروني بنجاح!');
      }
    } catch {
      setResendStatus('حدث خطأ، يرجى المحاولة لاحقاً');
    }
  };

  // If successfully submitted and awaiting email verification
  if (isSubmittedSuccess) {
    return (
      <div className={styles.confirmationBox}>
        <div className={styles.emailIconBig}>
          <i className="fa-regular fa-envelope-open"></i>
        </div>

        <h1 className={styles.confirmationTitle}>تحقق من بريدك الإلكتروني</h1>
        
        <p className={styles.confirmationText}>
          لقد أرسلنا رابط تأكيد الحساب إلى:
        </p>

        <div className={styles.emailBadge}>
          {email}
        </div>

        <p className={styles.confirmationText}>
          يرجى فتح بريدك الإلكتروني والضغط على الرابط المرفق لتفعيل حسابك والبدء في تجربة التسوق مع روح الرشاقة.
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
          onClick={handleResendConfirmation}
        >
          <i className="fa-solid fa-rotate-right"></i>
          لم يصلك الرابط؟ اضغط لإعادة الإرسال
        </button>

        <div className={styles.bottomLink} style={{ marginTop: '24px' }}>
          <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
            الذهاب إلى صفحة تسجيل الدخول
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ marginBottom: '24px' }}>
        <h1 className={styles.title}>إنشاء حساب جديد</h1>
        <p className={styles.subtitle}>انضم إلينا واستمتع بتجربة تسوق صحية ومميزة</p>
      </div>

      {error && (
        <div className={styles.errorAlert} role="alert">
          <i className="fa-solid fa-circle-exclamation"></i>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Name Fields */}
        <div className={styles.rowInputs}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="reg-firstname">
              الاسم الأول
            </label>
            <div className={styles.inputWrap}>
              <input
                id="reg-firstname"
                type="text"
                className={styles.input}
                placeholder="أحمد"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (error) setError('');
                }}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="reg-lastname">
              الاسم الأخير
            </label>
            <div className={styles.inputWrap}>
              <input
                id="reg-lastname"
                type="text"
                className={styles.input}
                placeholder="السيد"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (error) setError('');
                }}
                required
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {/* Email Field */}
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="reg-email">
            البريد الإلكتروني
          </label>
          <div className={styles.inputWrap}>
            <input
              id="reg-email"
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

        {/* Phone Field */}
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="reg-phone">
            رقم الجوال <span style={{ fontWeight: 'normal', color: 'var(--text-muted)', fontSize: '0.85rem' }}>(اختياري)</span>
          </label>
          <div className={styles.phoneWrap}>
            <input
              id="reg-phone"
              type="tel"
              className={styles.phoneInput}
              placeholder="5xxxxxxxx"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={loading}
            />
            <select
              className={styles.countryCodeSelect}
              value={phoneCountryCode}
              onChange={(e) => setPhoneCountryCode(e.target.value)}
              disabled={loading}
              aria-label="رمز الدولة"
            >
              <option value="+966">🇸🇦 +966</option>
              <option value="+20">🇪🇬 +20</option>
              <option value="+971">🇦🇪 +971</option>
              <option value="+965">🇰🇼 +965</option>
              <option value="+974">🇶🇦 +974</option>
              <option value="+968">🇴🇲 +968</option>
              <option value="+973">🇧🇭 +973</option>
              <option value="+962">🇯🇴 +962</option>
            </select>
          </div>
        </div>

        {/* Address Field */}
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="reg-address">
            العنوان <span style={{ fontWeight: 'normal', color: 'var(--text-muted)', fontSize: '0.85rem' }}>(اختياري)</span>
          </label>
          <div className={styles.inputWrap}>
            <input
              id="reg-address"
              type="text"
              className={styles.input}
              placeholder="المدينة، الحي، الشارع"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        {/* Password Field */}
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="reg-password">
            كلمة المرور
          </label>
          <div className={styles.inputWrap}>
            <input
              id="reg-password"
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

          {password && (
            <div className={styles.strengthMeter}>
              <div className={styles.strengthBarWrap}>
                <div
                  className={styles.strengthSegment}
                  style={{ backgroundColor: passwordStrength >= 1 ? strengthColor : 'var(--border)' }}
                ></div>
                <div
                  className={styles.strengthSegment}
                  style={{ backgroundColor: passwordStrength >= 2 ? strengthColor : 'var(--border)' }}
                ></div>
                <div
                  className={styles.strengthSegment}
                  style={{ backgroundColor: passwordStrength >= 3 ? strengthColor : 'var(--border)' }}
                ></div>
              </div>
              <div className={styles.strengthLabel} style={{ color: strengthColor }}>
                <span>قوة كلمة المرور:</span>
                <span>{strengthText}</span>
              </div>
            </div>
          )}
        </div>

        {/* Confirm Password Field */}
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="reg-confirmpassword">
            تأكيد كلمة المرور
          </label>
          <div className={styles.inputWrap}>
            <input
              id="reg-confirmpassword"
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
          {confirmPassword && password !== confirmPassword && (
            <span style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '4px', display: 'block', fontWeight: 600 }}>
              كلمات المرور غير متطابقة
            </span>
          )}
        </div>

        {/* Terms Checkbox */}
        <div className={styles.checkboxGroup} onClick={() => setAgreeTerms(!agreeTerms)}>
          <input
            type="checkbox"
            id="agree-terms"
            className={styles.checkboxInput}
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            disabled={loading}
            required
          />
          <label htmlFor="agree-terms" className={styles.checkboxLabel}>
            أوافق على <Link href="#" onClick={(e) => e.stopPropagation()}>الشروط والأحكام</Link> و <Link href="#" onClick={(e) => e.stopPropagation()}>سياسة الخصوصية</Link>
          </label>
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? (
            <>
              <span className={styles.spinner}></span>
              <span>جاري إنشاء الحساب...</span>
            </>
          ) : (
            <>
              <span>إنشاء الحساب</span>
              <i className="fa-solid fa-user-plus"></i>
            </>
          )}
        </button>
      </form>

      <div className={styles.bottomLink}>
        لديك حساب بالفعل؟ <Link href="/login">تسجيل الدخول</Link>
      </div>
    </>
  );
}
