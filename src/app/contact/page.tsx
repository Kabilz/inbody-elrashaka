import type { Metadata } from 'next';
import InfoPage, { infoStyles as s } from '@/components/layout/InfoPage';

export const metadata: Metadata = {
  title: 'تواصل معنا',
  description: 'تواصل مع روح الرشاقة عبر واتساب أو الهاتف، أو احجز موعد فحص مجاني مع أخصائي تغذية.',
  alternates: { canonical: '/contact' },
};

const CHANNELS = [
  {
    icon: 'fa-brands fa-whatsapp',
    title: 'واتساب',
    value: '0591640335',
    href: 'https://wa.me/966591640335',
  },
  {
    icon: 'fa-solid fa-phone',
    title: 'اتصل بنا',
    value: '0591640335',
    href: 'tel:0591640335',
  },
  {
    icon: 'fa-regular fa-calendar-check',
    title: 'احجز موعد فحص مجاني',
    value: 'احجز عبر واتساب',
    href: 'https://wa.me/966591640335?text=' + encodeURIComponent('مرحبا، أريد حجز موعد فحص مجاني'),
  },
];

export default function ContactPage() {
  return (
    <InfoPage title="تواصل معنا" subtitle="فريقنا وخبراء التغذية جاهزون للرد على استفساراتك">
      <div className={s.grid}>
        {CHANNELS.map((c) => (
          <a
            key={c.title}
            href={c.href}
            className={s.tile}
            target={c.href.startsWith('http') ? '_blank' : undefined}
            rel="noopener noreferrer"
          >
            <span className={s.tileIcon}><i className={c.icon} /></span>
            <h3>{c.title}</h3>
            <p dir="ltr">{c.value}</p>
          </a>
        ))}
      </div>
    </InfoPage>
  );
}
