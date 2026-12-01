import Link from 'next/link';
import { STOCK_HIGH, STOCK_LOW } from '@/lib/admin/format';

export type ReadoutRow = {
  id: string;
  name: string;
  href: string;
  avg: number;       // average units per active product
  products: number;
  low: number;       // products under the low line (incl. out of stock)
};

const SCALE_MAX = 200;
const TICKS = [0, 10, 50, 100, 150, 200];
const pos = (n: number) => `${Math.min(100, (Math.max(0, n) / SCALE_MAX) * 100)}%`;

/**
 * Stock read like a body-composition printout: each category is a bar on a
 * shared ruler, with the healthy band shaded. Under = restock soon, over = cash tied up.
 */
export function StockReadout({ rows }: { rows: ReadoutRow[] }) {
  return (
    <div className="relative overflow-x-auto overflow-y-hidden">
      <div className="min-w-[640px]">
        {/* Range heading */}
        <div className="grid grid-cols-[180px_1fr_120px] items-end gap-4 border-b border-a-ink px-5 pb-2 text-xs text-a-mute">
          <span>التصنيف</span>
          <div className="relative h-4">
            <span className="absolute translate-x-1/2 text-a-amber" style={{ insetInlineStart: pos(STOCK_LOW / 2) }}>نقص</span>
            <span className="absolute translate-x-1/2 font-medium text-a-leaf-dark" style={{ insetInlineStart: pos((STOCK_LOW + STOCK_HIGH) / 2) }}>طبيعي</span>
            <span className="absolute translate-x-1/2 text-a-info" style={{ insetInlineStart: pos((STOCK_HIGH + SCALE_MAX) / 2) }}>فائض</span>
          </div>
          <span className="text-start">متوسط الوحدات</span>
        </div>

        <ul>
          {rows.map((r) => {
            const tone = r.avg < STOCK_LOW ? 'bg-a-amber' : r.avg > STOCK_HIGH ? 'bg-a-info' : 'bg-a-ink';
            return (
              <li key={r.id} className="grid grid-cols-[180px_1fr_120px] items-center gap-4 border-b border-dashed border-a-rule px-5 py-3 last:border-solid">
                <Link href={r.href} className="min-w-0 rounded-sm focus-visible:outline-2 focus-visible:outline-a-leaf">
                  <span className="block truncate font-medium text-a-ink hover:text-a-leaf-dark">{r.name}</span>
                  <span className="block text-xs text-a-mute">
                    {r.products.toLocaleString('ar-SA')} منتج
                    {r.low > 0 && <span className="text-a-amber">، {r.low.toLocaleString('ar-SA')} يحتاج تعبئة</span>}
                  </span>
                </Link>

                <div className="relative h-5" role="img" aria-label={`${r.name}: متوسط ${Math.round(r.avg)} وحدة لكل منتج`}>
                  <div className="absolute inset-y-0 bg-a-leaf-tint" style={{ insetInlineStart: pos(STOCK_LOW), width: `calc(${pos(STOCK_HIGH)} - ${pos(STOCK_LOW)})` }} />
                  {TICKS.map((t) => (
                    <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-a-rule" style={{ insetInlineStart: pos(t) }} />
                  ))}
                  <div className={`absolute inset-y-[5px] origin-right rounded-[1px] ${tone} motion-safe:animate-[readout_700ms_cubic-bezier(.2,.7,.2,1)_both]`} style={{ insetInlineStart: 0, width: r.avg > 0 ? pos(r.avg) : '3px' }} />
                </div>

                <span className="text-lg font-semibold tabular-nums text-a-ink">{Math.round(r.avg).toLocaleString('ar-SA')}</span>
              </li>
            );
          })}
        </ul>

        {/* Ruler */}
        <div className="grid grid-cols-[180px_1fr_120px] gap-4 px-5 pt-1.5">
          <span />
          <div className="relative h-4 text-[0.7rem] tabular-nums text-a-mute">
            {TICKS.map((t) => (
              <span key={t} className="absolute translate-x-1/2" style={{ insetInlineStart: pos(t) }}>{t.toLocaleString('ar-SA')}</span>
            ))}
          </div>
          <span />
        </div>
      </div>
    </div>
  );
}
