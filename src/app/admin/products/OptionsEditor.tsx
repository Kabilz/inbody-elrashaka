'use client';

import { useState } from 'react';
import type { ProductOption } from '@/lib/productOptions';
import { btn, inputClass } from '@/components/admin/ui';

const emptyValue = () => ({ name: '', price: 0, image: null as string | null, available: true });

/**
 * Flavours, sizes and other choices for one product. Saved as JSON in the
 * hidden "options" field; the server cleans it with parseOptions().
 */
export function OptionsEditor({ defaultValue = [] }: { defaultValue?: ProductOption[] }) {
  const [options, setOptions] = useState<ProductOption[]>(defaultValue);

  const update = (i: number, change: Partial<ProductOption>) =>
    setOptions((list) => list.map((o, k) => (k === i ? { ...o, ...change } : o)));
  const updateValue = (i: number, j: number, change: Partial<ProductOption['values'][number]>) =>
    update(i, { values: options[i].values.map((v, k) => (k === j ? { ...v, ...change } : v)) });

  return (
    <div className="space-y-4">
      <input type="hidden" name="options" value={JSON.stringify(options)} />

      {options.length === 0 && <p className="text-sm text-a-mute">لا توجد خيارات. أضف خياراً مثل «النكهة» أو «المقاس» إن كان للمنتج أكثر من نوع.</p>}

      {options.map((o, i) => (
        <div key={i} className="rounded-lg border border-a-rule p-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid flex-1 gap-1 text-sm font-medium">
              اسم الخيار
              <input value={o.name} onChange={(e) => update(i, { name: e.target.value })} placeholder="مثال: النكهة" className={inputClass} />
            </label>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={o.required} onChange={(e) => update(i, { required: e.target.checked })} />
              يجب الاختيار قبل الشراء
            </label>
            <button type="button" className={btn.secondary} onClick={() => setOptions((list) => list.filter((_, k) => k !== i))}>
              حذف الخيار
            </button>
          </div>

          <table className="mt-4 w-full text-sm">
            <thead>
              <tr className="text-right text-a-mute">
                <th className="pb-2 font-medium">القيمة</th>
                <th className="pb-2 font-medium">زيادة السعر (ر.س)</th>
                <th className="pb-2 font-medium">رابط الصورة</th>
                <th className="pb-2 font-medium">متوفر</th>
                <th className="pb-2"><span className="sr-only">حذف</span></th>
              </tr>
            </thead>
            <tbody>
              {o.values.map((v, j) => (
                <tr key={j}>
                  <td className="py-1 pe-2">
                    <input aria-label="القيمة" value={v.name} onChange={(e) => updateValue(i, j, { name: e.target.value })} placeholder="مثال: فانيلا" className={inputClass} />
                  </td>
                  <td className="w-32 py-1 pe-2">
                    <input aria-label="زيادة السعر" type="number" min="0" step="0.01" dir="ltr" value={v.price} onChange={(e) => updateValue(i, j, { price: Number(e.target.value) || 0 })} className={inputClass} />
                  </td>
                  <td className="py-1 pe-2">
                    <input aria-label="رابط الصورة" dir="ltr" value={v.image ?? ''} onChange={(e) => updateValue(i, j, { image: e.target.value || null })} placeholder="اختياري" className={inputClass} />
                  </td>
                  <td className="w-16 py-1 text-center">
                    <input aria-label="متوفر" type="checkbox" checked={v.available} onChange={(e) => updateValue(i, j, { available: e.target.checked })} />
                  </td>
                  <td className="w-16 py-1">
                    <button type="button" className="text-a-mute hover:text-a-danger" aria-label={`حذف ${v.name || 'القيمة'}`} onClick={() => update(i, { values: o.values.filter((_, k) => k !== j) })}>
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" className={`${btn.secondary} mt-3`} onClick={() => update(i, { values: [...o.values, emptyValue()] })}>
            + إضافة قيمة
          </button>
        </div>
      ))}

      <button type="button" className={btn.secondary} onClick={() => setOptions((list) => [...list, { name: '', required: true, values: [emptyValue()] }])}>
        + إضافة خيار
      </button>
    </div>
  );
}
