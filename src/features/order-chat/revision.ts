import type { ApiOrder, OrderRevision } from '@/features/orders/orders.types';

/** The warranty's own length, as the screens word it; the backend holds the rule. */
export const REVISION_WINDOW_DAYS = 7;

/** The free rounds a digital order comes with when an older backend says nothing. */
const DEFAULT_DIGITAL_REVISIONS = 3;

/** The revision the worker is still on, if there is one. */
export const openRevision = (order: ApiOrder): OrderRevision | undefined =>
  order.revisions?.find(
    (revision) => revision.revisionStatus === 'REQUESTED' || revision.revisionStatus === 'ACCEPTED'
  );

/**
 * How many free rounds a digital order has left: what it was sold with, less
 * what is used. Null on a Home & Field order, which counts none — its 7-day
 * warranty is the guarantee (owner, 2026-12-29).
 */
export function freeRevisionsLeft(order: ApiOrder): number | null {
  if (order.serviceKind !== 'DIGITAL' || order.revisionsUsed == null) return null;
  return Math.max(0, (order.revisionsAllowed ?? DEFAULT_DIGITAL_REVISIONS) - order.revisionsUsed);
}

/** Whole days left to ask for one, or null when the window never opened or has closed. */
export function revisionDaysLeft(order: ApiOrder, now = Date.now()): number | null {
  if (order.orderStatus !== 'COMPLETED' || !order.revisionDeadline || openRevision(order)) return null;
  const left = new Date(order.revisionDeadline).getTime() - now;
  return left > 0 ? Math.ceil(left / (24 * 60 * 60 * 1000)) : null;
}

/** The client may send this order back right now. */
export const canAskRevision = (order: ApiOrder): boolean =>
  revisionDaysLeft(order) !== null && freeRevisionsLeft(order) !== 0;
