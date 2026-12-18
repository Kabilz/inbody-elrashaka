import type { Metadata } from 'next';
import InfoPage, { infoStyles as s } from '@/components/layout/InfoPage';
import TabbyDisclaimer from '@/components/ui/TabbyDisclaimer';
import { TABBY_NAME } from '@/lib/startTabby';

export const metadata: Metadata = {
  title: TABBY_NAME,
  description: 'كيف تدفع لاحقًا مع تابي عند الشراء من روح الرشاقة: الأسئلة الشائعة.',
  alternates: { canonical: '/tabby' },
};

// Follows Tabby's approved wording and shopper FAQ for Saudi Arabia (docs.tabby.ai/marketing/ksa).
// No number of payments and no "free": plans and fees differ per customer.
const FAQ = [
  {
    q: 'ما هي خدمة تابي؟',
    a: 'تابي خدمة تتيح لك الشراء الآن والدفع لاحقًا على دفعات. تظهر لك خطط الدفع المتاحة لك وتفاصيلها قبل تأكيد الطلب.',
  },
  {
    q: 'كيف أدفع مع تابي؟',
    a: 'أضف المنتجات إلى السلة، واختر «ادفع لاحقًا مع تابي» عند إتمام الطلب، ثم أدخل رقم جوالك ورمز التحقق، واختر خطة الدفع وراجعها قبل التأكيد. لا تحتاج إلى حساب مسبق في تابي.',
  },
  {
    q: 'من يمكنه استخدام تابي؟',
    a: 'من عمره 18 سنة أو أكثر، ولديه هوية سارية وبطاقة بنكية سارية. تراجع تابي كل طلب على حدة، وقد تختلف الخطط والحد المتاح من عميل لآخر.',
  },
  {
    q: 'هل توجد رسوم؟',
    a: 'قد تتضمن بعض خطط الدفع رسومًا أو ربح مرابحة، ويظهر لك المبلغ كاملًا قبل التأكيد. لا توجد رسوم تأخير.',
  },
  {
    q: 'ماذا يحدث إذا تأخرت في سداد دفعة؟',
    a: 'ترسل لك تابي تذكيرًا قبل موعد كل دفعة. إذا لم تُسدَّد في موعدها فلن تتمكن من الشراء مع تابي حتى تسددها، وقد يؤثر التأخر المتكرر على سجلك الائتماني في سمة.',
  },
  {
    q: 'هل يمكنني استرجاع طلب دفعته مع تابي؟',
    a: 'نعم، وفق سياسة الاستبدال والاسترجاع. بعد قبول الاسترجاع تعيد تابي المبلغ وتحدّث دفعاتك.',
  },
  {
    q: 'لمن أتوجه بالاستفسارات؟',
    a: 'استفسارات الدفعات والحساب عبر تطبيق تابي أو خدمة عملائها، واستفسارات الطلب والمنتجات عبر خدمة عملائنا.',
  },
];

export default function TabbyPage() {
  return (
    <InfoPage title={TABBY_NAME} subtitle="تسوّق الآن، وادفع على دفعات مع تابي">
      <div className={s.card}>
        {FAQ.map((item) => (
          <div key={item.q}>
            <h2>{item.q}</h2>
            <p>{item.a}</p>
          </div>
        ))}
        <TabbyDisclaimer />
      </div>
    </InfoPage>
  );
}
