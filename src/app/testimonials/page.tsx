import type { Metadata } from 'next';
import InfoPage from '@/components/layout/InfoPage';
import TestimonialsGrid from './TestimonialsGrid';

export const metadata: Metadata = { title: 'آراء العملاء | روح الرشاقة' };

export default function TestimonialsPage() {
  return (
    <InfoPage title="آراء العملاء" subtitle="تجارب عملائنا مع روح الرشاقة">
      <TestimonialsGrid />
    </InfoPage>
  );
}
