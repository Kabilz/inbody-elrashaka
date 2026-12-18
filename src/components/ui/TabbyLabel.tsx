import Image from 'next/image';
import { TABBY_NAME } from '@/lib/startTabby';

/** Tabby's official badge (https://docs.tabby.ai/marketing/ksa/logos). Never smaller than 24px high. */
export function TabbyBadge({ alt = '' }: { alt?: string }) {
  return <Image src="/tabby-badge.svg" alt={alt} width={61} height={24} unoptimized />;
}

/** The name and badge Tabby requires wherever it can be picked as a payment method. */
export default function TabbyLabel() {
  return (
    <b style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      {TABBY_NAME}
      <TabbyBadge />
    </b>
  );
}
