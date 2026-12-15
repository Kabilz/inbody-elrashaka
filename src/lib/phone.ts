const toLatinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

/**
 * A Saudi mobile number in one form, however it was typed: "0500000000", "500000000"
 * and "00966500000000" all give "+966500000000". Anything else gives null.
 */
export function saudiMobile(typed: string): string | null {
  const digits = toLatinDigits(typed).replace(/\D/g, '').replace(/^00/, '').replace(/^966/, '').replace(/^0+/, '');
  return /^5\d{8}$/.test(digits) ? `+966${digits}` : null;
}

/** Repairs numbers saved with an extra zero: "+966 0500000000" becomes "+966500000000". */
export function cleanPhone(phone: string): string {
  return toLatinDigits(phone).replace(/[^\d+]/g, '').replace(/^\+9660+/, '+966');
}
