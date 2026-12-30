import type { ApiOrder } from '@/features/orders/orders.types';

/** The statuses whose visit time can still be moved; the backend checks the same. */
const CHANGEABLE = ['PENDING', 'ACCEPTED', 'IN_PROGRESS'];

/**
 * A digital order has no visit hour: what moves is its delivery deadline, a
 * day (owner, 2026-12-12). Everything else works the same.
 */
export const isDeadlineOrder = (order: ApiOrder) => order.serviceKind === 'DIGITAL';

/** What the + menu's entry is called on this order. */
export const scheduleChangeLabel = (order: ApiOrder) =>
  isDeadlineOrder(order) ? 'Change deadline' : 'Change schedule';

/**
 * Whether the schedule may still be moved (owner, 2026-12-10): the order is
 * running and nobody has arrived yet. The backend checks it again.
 */
export const canChangeSchedule = (order: ApiOrder): boolean =>
  CHANGEABLE.includes(order.orderStatus) &&
  !order.timing?.arrivedAt &&
  Boolean(isDeadlineOrder(order) ? order.bookingDetail?.scheduledDate : order.bookingDetail?.timeSlot);
