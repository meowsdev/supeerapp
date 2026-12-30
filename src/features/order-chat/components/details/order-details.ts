import type { ApiOrder } from '@/features/orders/orders.types';

/** `30 Dec 2026, 05:19 pm` — the details sheet's one date format. */
export function formatDateTime(value?: string | null): string {
  if (!value) return '';
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

type Person = { name?: string | null; username?: string | null } | null | undefined;

/** Their name, else their @username; nothing when there is no one. */
export function personName(person: Person): string {
  if (!person) return '';
  return person.name || (person.username ? `@${person.username}` : '');
}

/** Who placed the order, in words. The web's `CREATOR_HOW`. */
export const CREATED_HOW: Record<string, string> = {
  CLIENT: 'The client placed it in the app',
  PARTNER: 'A partner made it for their client',
  ADMIN: 'Staff made it for the client',
};

export const PAYMENT_STATUS_TEXT: Record<string, string> = {
  UNPAID: 'Unpaid',
  PENDING: 'Unpaid',
  PARTIAL: 'Partly paid',
  PAID: 'Paid',
  REFUNDED: 'Refunded',
};

/**
 * The bill is settled, so how it was paid and any tip are worth showing.
 * Master-web's `isSettled`, in the one line the app needs.
 */
export const isSettled = (order: ApiOrder): boolean =>
  order.paymentStatus === 'PAID' || Number(order.dueAmount ?? 0) <= 0;

/** The service's own name, whatever shape the order came in. */
export const serviceName = (order: ApiOrder): string =>
  order.service?.category?.name ?? order.service?.name ?? '';
