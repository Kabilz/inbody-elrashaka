export type ActionState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
} | null;

export const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === 'string' ? v.trim() : '';
};

export const optStr = (fd: FormData, key: string) => str(fd, key) || null;

export const num = (fd: FormData, key: string): number | null => {
  const raw = str(fd, key);
  if (raw === '') return null;
  const n = Number(raw.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
  return Number.isFinite(n) ? n : NaN;
};

export const bool = (fd: FormData, key: string) => fd.get(key) === 'on' || fd.get(key) === 'true';

export const list = (fd: FormData, key: string) =>
  fd.getAll(key).filter((v): v is string => typeof v === 'string' && v.trim() !== '');

export function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\-؀-ۿ]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function fail(errors: Record<string, string>, message = 'راجع الحقول المحددة'): ActionState {
  return { ok: false, message, errors };
}

/** Maps common Postgres errors to a sentence an admin can act on. */
export function dbError(error: { code?: string; message: string }): ActionState {
  if (error.code === '23505') {
    return { ok: false, message: 'الرابط المختصر أو الرمز مستخدم من قبل، اختر قيمة أخرى', errors: { slug: 'مستخدم من قبل', code: 'مستخدم من قبل' } };
  }
  if (error.code === '23503') {
    return { ok: false, message: 'لا يمكن الحذف لأن هذا العنصر مرتبط ببيانات أخرى' };
  }
  if (error.code === '42501') {
    return { ok: false, message: 'ليست لديك صلاحية لهذه العملية' };
  }
  return { ok: false, message: `تعذر الحفظ: ${error.message}` };
}
