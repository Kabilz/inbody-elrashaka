import { TabbyBadge } from './TabbyLabel';
import { TABBY_DISCLAIMER } from '@/lib/startTabby';

/** Tabby's legal text, with its badge, for pages that mention its plans. */
export default function TabbyDisclaimer() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-muted)', fontSize: '.8rem', lineHeight: 1.7 }}>
      <span style={{ flexShrink: 0 }}><TabbyBadge alt="تابي" /></span>
      <span>{TABBY_DISCLAIMER}</span>
    </div>
  );
}
