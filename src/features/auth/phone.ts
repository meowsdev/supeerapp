/**
 * Bangladesh only: the field asks for the 11 digits with the leading 0, and
 * the backend wants them in international form.
 */
export function toInternational(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('880')) return `+${digits}`;
  if (digits.startsWith('0')) return `+88${digits}`;
  return `+880${digits}`;
}

/** 11 digits starting with 01: what Send OTP waits for. */
export const isBdPhone = (phone: string) => /^01\d{9}$/.test(phone.replace(/\D/g, ''));
