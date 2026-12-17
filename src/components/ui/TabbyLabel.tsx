import Image from 'next/image';
import { TABBY_NAME } from '@/lib/startTabby';

/** The name and badge Tabby requires wherever it can be picked as a payment method. */
export default function TabbyLabel() {
  return (
    <b style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      {TABBY_NAME}
      <Image src="/tabby-badge.png" alt="" width={61} height={24} unoptimized />
    </b>
  );
}
