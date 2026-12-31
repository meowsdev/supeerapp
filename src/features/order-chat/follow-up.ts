import type { ApiOrder } from '@/features/orders/orders.types';

/**
 * A held order's follow-up with the client (`followUpAt`, owner 2026-12-08), as master-web's `lib/follow-up.ts`
 * sees it. Only the running-hold half is here: an Unassigned order with no partner is staff's, and the office
 * works on the web.
 *
 * The follow-up is due inside its own two-hour window. Miss it and the partner's ranking loses a little and a
 * counselor takes the order over — which is exactly why the worker must be able to move it from the phone.
 * The client never sees any of this.
 */

/** A running order (accepted or in progress) that somebody put on hold: its follow-up is the worker's. */
export const isRunningHold = (order: ApiOrder) =>
  (order.orderStatus === 'ACCEPTED' || order.orderStatus === 'IN_PROGRESS') && Boolean(order.isOnHold);

/** A running hold that already has a time set, so there is something to move. */
export const hasFollowUp = (order: ApiOrder) => isRunningHold(order) && Boolean(order.followUpAt);

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

/** "2026-12-10T04:00:00Z" → "2026-12-10", its Dhaka day, so the picker opens on the day already chosen. */
export const dhakaDay = (iso: string): string => {
  const at = new Date(iso).getTime();
  if (!Number.isFinite(at)) return '';
  return new Date(at + DHAKA_OFFSET_MS).toISOString().slice(0, 10);
};

/** "10 December, 10:00 AM" in Dhaka — `en-GB` in both languages, as every date in this app is. */
export const formatFollowUpAt = (iso: string): string =>
  new Date(iso).toLocaleString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
