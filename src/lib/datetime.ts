/**
 * Date boxes (<input type="datetime-local">) hold a time with no timezone.
 * The browser knows the admin's timezone; the server (UTC) does not. So the
 * browser converts to a full UTC time before saving, and the server only
 * accepts full times — it never guesses.
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** Browser: "2026-12-01T07:07" in the admin's local time → UTC ISO string. */
export function localInputToISO(local: string): string {
  if (!local) return '';
  const d = new Date(local); // parsed as local time by the browser
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

/** Browser: stored UTC ISO string → "YYYY-MM-DDTHH:mm" in the admin's local time. */
export function isoToLocalInput(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Server: full ISO time → normalised ISO; empty → null; anything without a timezone → undefined (invalid). */
export function parseISOField(value: string): string | null | undefined {
  if (!value) return null;
  if (!/(Z|[+-]\d{2}:?\d{2})$/.test(value)) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}
