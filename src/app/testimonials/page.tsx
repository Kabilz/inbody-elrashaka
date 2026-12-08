import type { Metadata } from 'next';
import InfoPage from '@/components/layout/InfoPage';
import TestimonialsGrid from './TestimonialsGrid';

export const metadata: Metadata = {
  title: 'آراء العملاء',
  description: 'تجارب عملاء روح الرشاقة مع منتجاتنا وبرامج التغذية والمتابعة.',
  alternates: { canonical: '/testimonials' },
};

export default function TestimonialsPage() {
  return (
    <InfoPage title="آراء العملاء" subtitle="تجارب عملائنا مع روح الرشاقة">
      <TestimonialsGrid />
    </InfoPage>
  );
}
