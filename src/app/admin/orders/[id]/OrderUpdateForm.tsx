'use client';

import { updateOrder } from '@/actions/admin/sales';
import { ActionForm, SubmitButton } from '@/components/admin/client';
import { Field, inputClass, textareaClass } from '@/components/admin/ui';
import { ORDER_STATUS, PAYMENT_STATUS } from '@/lib/admin/format';

export function OrderUpdateForm({ id, status, payment, notes }: { id: string; status: string; payment: string; notes: string }) {
  return (
    <ActionForm action={updateOrder.bind(null, id)}>
      {() => (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="حالة الطلب" name="status">
            <select id="status" name="status" defaultValue={status} className={inputClass}>
              {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </Field>
          <Field label="حالة الدفع" name="payment_status">
            <select id="payment_status" name="payment_status" defaultValue={payment} className={inputClass}>
              {Object.entries(PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </Field>
          <Field label="ملاحظات داخلية" name="internal_notes" hint="لا يراها العميل. مثل رقم الشحنة أو تفاصيل التواصل." className="sm:col-span-2">
            <textarea id="internal_notes" name="internal_notes" rows={3} defaultValue={notes} className={textareaClass} />
          </Field>
          <div className="sm:col-span-2"><SubmitButton>حفظ التحديث</SubmitButton></div>
        </div>
      )}
    </ActionForm>
  );
}
