'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './Footer.module.css';
import { createClient } from '@/utils/supabase/client';
import { STORE_COMMERCIAL_REGISTER, STORE_LEGAL_NAME } from '@/lib/site';

type Store = {
  description: string; phone: string; whatsapp: string; email: string;
  instagram: string; snapchat: string; facebook: string; commercial_register: string; vat_number: string;
};

const DEFAULTS: Store = {
  description: '"روح الرشاقة" هو المركز الفريد كلياً في السعودية برؤيته في دعم رواده لإتباع أنماط الحياة الصحية من خلال أفضل خبراء التغذية و أنظمة غذائية ذكية ومنتجات منوعة تمكن من الوصول إلي الوزن المثالي',
  phone: '0591640335', whatsapp: '966591640335', email: '',
  instagram: '', snapchat: '', facebook: '', commercial_register: STORE_COMMERCIAL_REGISTER, vat_number: '',
};

/** Store contact details saved from /admin/settings, falling back to the built-in values. */
function useStore() {
  const [store, setStore] = useState<Store>(DEFAULTS);
  useEffect(() => {
    createClient().from('site_settings').select('value').eq('key', 'store').maybeSingle().then(({ data }) => {
      const v = (data?.value ?? {}) as Partial<Store>;
      setStore((d) => ({ ...d, ...Object.fromEntries(Object.entries(v).filter(([, x]) => x !== '' && x != null)) }));
    });
  }, []);
  return store;
}

export default function Footer() {
  const store = useStore();
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* Logo */}
        <div className={styles.logoWrap}>
          <img src="/logo.jpeg" alt="روح الرشاقة" />
        </div>

        {/* Text */}
        <p className={styles.desc}>
          {store.description}
        </p>

        {/* Social */}
        <div className={styles.socialList}>
          <a href={store.facebook || '#'} target={store.facebook ? '_blank' : undefined} rel="noopener noreferrer" className={styles.socialItem} aria-label="Facebook"><i className="fa-brands fa-facebook-f"></i></a>
          <a href={store.snapchat || '#'} target={store.snapchat ? '_blank' : undefined} rel="noopener noreferrer" className={styles.socialItem} aria-label="Snapchat"><i className="fa-brands fa-snapchat"></i></a>
          <a href={store.instagram || '#'} target={store.instagram ? '_blank' : undefined} rel="noopener noreferrer" className={styles.socialItem} aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
        </div>

        {/* Commercial Registry */}
        <div className={styles.registryBlock}>
          <div className={styles.registryText}>
            <div>{STORE_LEGAL_NAME}</div>
            <div>السجل التجاري (الرقم الوطني الموحد)</div>
            <div style={{ fontWeight: 800 }}>{store.commercial_register}</div>
          </div>
          <div className={styles.registryImgWrap}>
            <img src="https://cdn.salla.network/images/sbc.png?v=1" alt="سجل تجاري" className={styles.registryImg} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement!.innerHTML = '<i class="fa-solid fa-scale-balanced" style="font-size: 32px; color: #fff;"></i>'; }} />
          </div>
        </div>

        {/* Contact Title */}
        <h3 className={styles.title}>تواصل معنا</h3>

        {/* Contact Icons */}
        <div className={styles.contactIcons}>
          <a href={store.email ? `mailto:${store.email}` : '/contact'} className={styles.socialItem} aria-label="Email"><i className="fa-regular fa-envelope"></i></a>
          <a href={`tel:${store.phone}`} className={styles.socialItem} aria-label="Phone"><i className="fa-solid fa-phone"></i></a>
          <a href={`tel:${store.phone}`} className={styles.socialItem} aria-label="Mobile"><i className="fa-solid fa-mobile-screen"></i></a>
          <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noopener noreferrer" className={styles.socialItem} aria-label="WhatsApp"><i className="fa-brands fa-whatsapp"></i></a>
        </div>

        {/* Links Title */}
        <h3 className={styles.title}>روابط مهمة</h3>

        {/* Links Grid */}
        <div className={styles.linksGrid}>
          <div className={styles.linksCol}>
            <Link href="/blog">المدونة</Link>
            <Link href="/privacy">سياسة الخصوصية</Link>
            <Link href="/returns">الاستبدال والاسترجاع</Link>
          </div>
          <div className={styles.linksCol}>
            <Link href="/about">من نحن</Link>
            <Link href="/tabby">استفسارت لمستخدم نظام التقسيط تابي</Link>
          </div>
        </div>

        {/* VAT Block — only once a VAT number is saved in /admin/settings */}
        {store.vat_number && (
        <div className={styles.vatBlock}>
          <div className={styles.vatText}>
            <div>الرقم الضريبي</div>
            <div style={{ fontWeight: 800 }}>{store.vat_number}</div>
          </div>
          <img src="https://cdn.salla.network/images/tax.png?v=2.0.5" alt="الرقم الضريبي" className={styles.vatImg} />
        </div>
        )}
      </div>


    </footer>
  );
}
