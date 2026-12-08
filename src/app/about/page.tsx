import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage, { infoStyles as s } from '@/components/layout/InfoPage';

export const metadata: Metadata = {
  title: 'من نحن',
  description: 'تعرّف على مركز روح الرشاقة: خبراء تغذية، فحص InBody، وأنظمة غذائية ومنتجات تساعدك على الوصول لوزنك المثالي.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <InfoPage title="من نحن" subtitle="تعرّف على مركز روح الرشاقة">
      <div className={s.card}>
        <h2>ما هو مركز روح الرشاقة؟</h2>
        <p>
          "روح الرشاقة" مركز ومتجر سعودي متخصص في دعم عملائه لاتباع نمط حياة صحي، من خلال نخبة من خبراء
          التغذية، وأنظمة غذائية مصممة لكل شخص، ومنتجات مختارة بعناية تساعد على الوصول إلى الوزن المثالي
          والحفاظ عليه.
        </p>

        <h2>ماذا نقدم؟</h2>
        <ul>
          <li>استشارات تغذية ومتابعة دورية مع أخصائيين معتمدين.</li>
          <li>فحص InBody لتحليل مكونات الجسم ومتابعة التقدم.</li>
          <li>اشتراكات وأنظمة غذائية لإنقاص الوزن، وللرياضيين، وللأطفال.</li>
          <li>السناكس الصحية، والملابس والأدوات الرياضية.</li>
        </ul>

        <h2>رؤيتنا</h2>
        <p>أن نكون الوجهة الأولى في المملكة لكل من يبحث عن حياة صحية ووزن مثالي بطريقة آمنة ومستدامة.</p>

        <h2>لماذا تختارنا؟</h2>
        <ul>
          <li>منتجات أصلية من علامات تجارية موثوقة.</li>
          <li>خدمة عملاء وخبراء تغذية متاحون للرد على استفساراتك.</li>
          <li>وسائل دفع متعددة، منها الدفع بالتقسيط.</li>
        </ul>

        <Link href="/contact" className={s.btn}>
          تواصل معنا <i className="fa-solid fa-arrow-left" />
        </Link>
      </div>
    </InfoPage>
  );
}
