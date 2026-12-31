/** Numbers, prices and dates use en-GB in both languages, as on the web. */
const LOCALE = 'en-GB';

export function formatAmount(amount: number): string {
  return `৳${new Intl.NumberFormat(LOCALE).format(amount)}`;
}

export function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatTime(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat(LOCALE, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/** "29 Dec, 8:05 pm": a moment in one short line, for a list row's meta. */
export function formatShortDateTime(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/** Minutes in words: 150 → "2 hr 30 min", 45 → "45 min" (master-web's `formatDuration`). */
export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

/** A moment in Dhaka's own clock, which is what every deadline is set in. */
export function formatDhakaTime(value: string, withDay = true): string {
  return new Date(value).toLocaleString(LOCALE, {
    timeZone: 'Asia/Dhaka',
    ...(withDay ? { day: 'numeric', month: 'short' } : {}),
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * A Bangladeshi number with its middle hidden: `01844909224` → `0184****224` (owner's profile screen,
 * 2026-12-31). The profile shows it this way so a screenshot or a shoulder does not carry the whole
 * number; the edit form still holds every digit, because that is where it is read and changed.
 */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^88/, '');
  if (digits.length < 8) return digits;
  return `${digits.slice(0, 4)}****${digits.slice(-3)}`;
}
