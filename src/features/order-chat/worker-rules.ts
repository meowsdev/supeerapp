import type { ApiOrder } from '@/features/orders/orders.types';

/**
 * When each of the worker's own actions is allowed. Every rule here is
 * master-web's, word for word, so the app never offers what the backend will
 * refuse: the menu only asks, the server still decides.
 */

/** "I have arrived" opens this long before the booked window (backend EARLY_ARRIVAL_MIN). */
const EARLY_ARRIVAL_MS = 12 * 60 * 60 * 1000;

const isRunning = (order: ApiOrder) =>
  order.orderStatus === 'ACCEPTED' || order.orderStatus === 'IN_PROGRESS';

/** When "I have arrived" becomes pressable, as an ISO time. */
export const arrivalOpensAt = (slotStart: string): string =>
  new Date(new Date(slotStart).getTime() - EARLY_ARRIVAL_MS).toISOString();

/** Worth showing "I have arrived": a running, timed order nobody has arrived at. */
export const awaitsArrival = (order: ApiOrder): boolean =>
  Boolean(order.timing) &&
  !order.timing?.arrivedAt &&
  order.timing?.phase !== 'DONE' &&
  isRunning(order) &&
  !order.isOnHold;

/** A price cannot be sent before arriving at a timed order; the backend refuses it too. */
export const mustArriveBeforePricing = (order: ApiOrder): boolean =>
  Boolean(order.timing) && !order.timing?.arrivedAt;

/** An order somebody other than the client wrote: its price is edited as a quotation. */
export const isQuotationOrder = (order: ApiOrder): boolean =>
  Boolean(order.createdByRole) && order.createdByRole !== 'CLIENT';

/** Digital work that can be handed over: priced, and the job has started. */
export const isDeliverable = (order: ApiOrder): boolean =>
  !order.isPricePending &&
  (order.orderStatus === 'IN_PROGRESS' || order.orderStatus === 'COMPLETED');

/** A cash Work Complete sitting with an admin: the work is done, the order still runs. */
export const waitingCompletion = (order: ApiOrder): boolean =>
  (order.statusRequests ?? []).some((request) => request.toStatus === 'COMPLETED');

/** Which deadline the worker can ask more time for, or null when neither. */
export function extensionKind(order: ApiOrder): 'ARRIVAL' | 'WORK' | null {
  const timing = order.timing;
  if (!timing || timing.phase === 'DONE' || !isRunning(order) || order.isOnHold) return null;
  return timing.arrivedAt ? 'WORK' : 'ARRIVAL';
}

/**
 * Work Complete, or Revision Done while a revision is open: what the one
 * button says, and whether it can be pressed. A job with no agreed price
 * cannot be finished, and the label says so instead of greying out silently.
 */
export function workCompleteState(
  order: ApiOrder,
  isInRevision: boolean
): { label: string; isEnabled: boolean } {
  // ৳0 left is not a wait: the client paid it all in advance and nothing can arrive.
  const nothingLeftToPay = Number(order.dueAmount ?? 0) <= 0;
  const isWaitingForOnlinePayment =
    order.paymentMode === 'ONLINE' && order.orderStatus !== 'COMPLETED' && !nothingLeftToPay;
  const isWaitingForApproval = waitingCompletion(order);

  const label = isWaitingForOnlinePayment
    ? 'Waiting for payment...'
    : isWaitingForApproval
      ? 'Waiting for approval...'
      : isInRevision
        ? 'Revision Done'
        : order.isPricePending
          ? 'Set the price first'
          : 'Work Complete';

  return {
    label,
    isEnabled:
      order.orderStatus === 'IN_PROGRESS' &&
      !isWaitingForOnlinePayment &&
      !isWaitingForApproval &&
      !order.isPricePending &&
      !order.isOnHold,
  };
}
