import type { Role } from '@/types/role.types';

/**
 * The backend's own `OrderStatus` enum (prisma/schema.prisma). Add a value
 * here, never a loose string — and never a name the backend does not know.
 */
export const ORDER_STATUSES = [
  'PENDING',
  'ACCEPTED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'DISPUTED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** What a status is called on screen; the enum name itself is never shown. */
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  IN_PROGRESS: 'Running',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  DISPUTED: 'On hold',
};

/** One person on an order, as the backend nests them. */
type OrderUser = {
  id: string;
  name?: string | null;
  username?: string | null;
  profilePhoto?: string | null;
  /** Masked for everyone but staff (`017****4585`), by the backend's own interceptor. */
  mobileNumber?: string | null;
};

/** One trip back for a fix, as the details panel tells its story. */
export type OrderRevision = {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  completedAt?: string | null;
  revisionStatus?: string | null;
  issueDescription?: string | null;
  completionReason?: string | null;
  wasQualityIssue?: boolean | null;
};

/** Where an order stands on the clock, as the backend names the phases. */
export type TimingPhase = 'WAITING' | 'ARRIVED' | 'DONE';

/**
 * One order's clock (on-time service): the booked window, when the worker
 * must be there, when the work must be done, and how late each already is.
 * Null on an order with no clock — one nobody has taken, or a digital one.
 */
export type OrderTiming = {
  slotStart: string;
  slotEnd: string;
  arriveBy: string;
  arrivedAt: string | null;
  finishBy: string | null;
  workMinutes: number;
  arrivalLateMin: number;
  workLateMin: number;
  isLate: boolean;
  phase: TimingPhase;
  /** Late to arrive by two hours or more: the office should move the order. */
  needsReassign: boolean;
  canMarkArrived: boolean;
  arrivalDisputedAt: string | null;
  arrivalDisputeConfirmed: boolean | null;
};

/** One move of an order's status, as the backend keeps it (`GET /orders/:id/status-log`). */
export type OrderStatusLogEntry = {
  id: string;
  changedByRole: string;
  changedByName: string | null;
  fromStatus: OrderStatus;
  toStatus: OrderStatus;
  wasOnHold: boolean;
  isOnHold: boolean;
  reason: string;
  /** Set when it was a worker's request that an admin approved. */
  approvedByName?: string | null;
  createdAt: string;
  /** This viewer made the change: the chat shows it on their side. */
  isMine?: boolean;
};

/** One part of the bill paid before the job closed, kept as its own receipt. */
export type OrderAdvancePayment = {
  amount: string | number;
  /** CASH, BKASH, NAGAD or CARD, as the backend writes it. */
  method: string;
  /** The bill and what was left right after this payment, so a later charge never rewrites it. */
  totalAtPayment?: string | number | null;
  dueAfter?: string | number | null;
  createdAt: string;
};

/**
 * What `GET /orders` answers with: the whole order row and its relations. Only
 * the parts the app reads are written down; the rest come along untouched.
 */
export type ApiOrder = {
  id: string;
  referenceCode: string;
  orderStatus: OrderStatus;
  totalPrice: string | number;
  /** What it was priced at when it was placed, before any change. The receipt falls back to it. */
  originalPrice?: string | number | null;
  /** What is still owed on this order. The one number that says money is due. */
  dueAmount?: string | number | null;
  advancePaid?: string | number | null;
  /**
   * What the client actually paid in cash on an order that was then cancelled. A cancelled job's costs are
   * measured against this, not against `totalPrice`, which is ৳0 on a custom order cancelled before its price
   * was ever set.
   */
  cancelPaidAmount?: string | number | null;
  /** PENDING, PARTIAL, PAID or REFUNDED, as the backend writes it. */
  paymentStatus?: string | null;
  /** A custom order with no agreed price yet: there is no bill to owe. */
  isPricePending?: boolean | null;
  /** Home & Field, or the online-delivery kind (docs/digital-service.md). */
  serviceKind?: 'HOME' | 'DIGITAL' | null;
  /** False when the client never verified their number: they cannot pay or answer online. */
  canPayOnline?: boolean;
  /** False while nobody is on the job, or once it is closed: the message box is locked. */
  isChatOpen?: boolean;
  createdAt: string;
  /** When a partner took it; until then the order card counts the waiting up. */
  acceptedAt?: string | null;
  serviceId: string;
  clientId: string;
  partnerId: string | null;
  /** Paused by staff or a worker; the status itself does not change. */
  isOnHold?: boolean;
  /** When the client will be followed up on a held job. Workers and staff only; a client never gets it. */
  followUpAt?: string | null;
  /** A hold / cancel waiting for staff. The backend sends at most one. */
  statusRequests?: { id: string; toStatus?: string | null; onHold?: boolean | null }[] | null;
  /** The clock: when they must arrive, when the work must be done, and whether it is already late. */
  timing?: OrderTiming | null;
  /** Each part of the bill paid early, oldest first, as its own receipt. */
  advancePayments?: OrderAdvancePayment[] | null;
  /** A completed order sent back for a fix; the open one is the one without `completedAt`. */
  revisions?: OrderRevision[] | null;
  /** Last moment the order may be sent back: seven days after it was finished. */
  revisionDeadline?: string | null;
  /** Digital work only: how many free rounds it came with, and how many are gone. */
  revisionsAllowed?: number | null;
  revisionsUsed?: number | null;
  service?: { name?: string | null; category?: { name?: string | null } | null } | null;
  client?: { userId: string; user?: OrderUser | null } | null;
  partner?: {
    userId: string;
    companyName?: string | null;
    rating?: string | number | null;
    user?: OrderUser | null;
  } | null;
  specialist?: { userId: string; user?: OrderUser | null } | null;
  bookingDetail?: {
    subServiceName?: string | null;
    description?: string | null;
    addressDetail?: string | null;
    districtId?: number | null;
    upazilaId?: number | null;
    /** YYYY-MM-DD. */
    scheduledDate?: string | null;
    timeSlot?: string | null;
    /**
     * The priced lines, frozen when the order was placed. `unitPrice` is the rate one of them went
     * at; the backend writes it beside the count and the line's own total.
     */
    priceBreakdown?:
      | { label: string; count: number; amount: string | number; unitPrice?: string | number | null }[]
      | null;
  } | null;

  /*
   * What the details panel adds on top of what a row needs. All optional: the
   * list endpoint sends them too, and an older backend simply sends fewer.
   */
  /** False while the order is only offered: the partner on the row is a stand-in. */
  isAccepted?: boolean;
  /** When my own offer runs out, while it is only offered to me. */
  myOfferExpiresAt?: string | null;
  /** An admin is moving a late order to me: accepting starts the arrival clock now. */
  isReassignOffer?: boolean;
  /** CLIENT, PARTNER or ADMIN — who placed it. */
  createdByRole?: string | null;
  createdBy?: { name?: string | null } | null;
  /** The whole number of a client who never verified by OTP, for the worker on this order. */
  clientPhoneForWorker?: string | null;
  completedAt?: string | null;
  updatedAt?: string;
  /** CASH or ONLINE, once the bill is settled. */
  paymentMode?: string | null;
  /** When the settling payment was written. With `paymentMode`, the bill is settled. */
  paymentCreatedAt?: string | null;
  /** PENDING while an online payment has not reached the office yet. */
  confirmationStatus?: string | null;
  /** What was charged for the service and parts, as the settlement wrote it. */
  serviceAmountPaid?: string | number | null;
  /** The platform's share; on a cash job it becomes the worker's own due. */
  adminCommission?: string | number | null;
  tipAmount?: string | number | null;
  /** Last moment a review can be given; after it the window has closed. */
  reviewWindowEndsAt?: string | null;
  /** Both reviews are out in the open from this moment. */
  reviewsPublishedAt?: string | null;
  /** The other side has already reviewed; theirs appears once this one is given. */
  counterpartReviewed?: boolean;
  /** The client's review of the partner, once it is theirs to see (blind reviews). */
  partnerReview?: { clientRating: number; reviewComment?: string | null } | null;
  /** The partner's review of the client. */
  clientRating?: { rating: number; comment?: string | null } | null;
};

/**
 * The bill has been settled: a payment was written and it says how. Until
 * then a completed job is still waiting for money (master-web's `isSettled`).
 */
export const isSettled = (order: ApiOrder): boolean =>
  Boolean(order.paymentCreatedAt && order.paymentMode);

/**
 * Which of the five filters an order belongs to. `CANCELLED` is in none of
 * them: a cancelled order shows under All and nowhere else (owner's screen).
 */
export const ORDER_GROUPS = ['PENDING', 'ACTIVE', 'REVISION', 'COMPLETE'] as const;

export type OrderGroup = (typeof ORDER_GROUPS)[number];

export const ORDER_GROUP_LABEL: Record<OrderGroup, string> = {
  PENDING: 'Pending',
  ACTIVE: 'Active',
  REVISION: 'Revision',
  COMPLETE: 'Complete',
};

/**
 * This order is only offered to the person looking: it is theirs if they take
 * it before the offer runs out or somebody else does.
 */
export type OrderOffer = {
  /** When this person's own offer runs out; null when it has no end. */
  expiresAt: string | null;
  /** An admin moving a late order over, rather than a new order going out. */
  isReassign: boolean;
};

/** The word and the colour on a row's pill. */
export type OrderMark = 'ACTIVE' | 'LATE' | 'PENDING' | 'REVISION' | 'CANCEL' | 'COMPLETED';

/** What one row of the list shows. The service maps an `ApiOrder` into this. */
export type OrderSummary = {
  id: string;
  code: string;
  title: string;
  status: OrderStatus;
  group: OrderGroup | null;
  mark: OrderMark;
  amount: number;
  scheduledAt: string | null;
  /** The booked visit window, exactly as the backend lists it; null on a job with no visit. */
  timeSlot: string | null;
  /** When it ended: completed, or last touched if it was cancelled. Null while it runs. */
  finishedAt: string | null;
  /** The other side's account id: what a profile, a chat or their page is opened with. '' when unknown. */
  counterpartUserId: string;
  counterpartName: string;
  /** Shown beside the code, as the owner's screen has it: `@hamid`. */
  counterpartUsername: string;
  counterpartPhotoUrl?: string | null;
  /** What is still owed on it, 0 when nothing is. */
  dueAmount: number;
  /** It owes money, so it belongs in "What I owe". */
  hasDue: boolean;
  /** A partner has taken it, so the due may be paid now. */
  isPayable: boolean;
  /** When the clock on this order runs out; null when it has none. */
  deadlineAt: string | null;
  /** Already past its deadline. */
  isLate: boolean;
  /** Offered, not theirs yet: the row carries Accept and Decline. */
  offer: OrderOffer | null;
};

/*
 * Money is still owed on this order. What is owed is `dueAmount`, and nothing
 * else (master-web's `hasMoneyDue`, owner 2026-12-29): a bill that grew after
 * it was settled owes again, and reading the amount is what keeps such an
 * order payable. A cancelled order's money follows the cancel rules, a
 * refunded one owes nothing, and an order with no price yet has no bill.
 */
export const hasMoneyDue = (order: ApiOrder): boolean =>
  !order.isPricePending &&
  order.orderStatus !== 'CANCELLED' &&
  order.paymentStatus !== 'REFUNDED' &&
  Number(order.dueAmount ?? 0) > 0;

/**
 * Online payment is open once a partner has taken the order and until the
 * bill is settled, which is what the backend allows too. A Complete order
 * that still owes is payable; a PENDING one is not — nobody is on the job yet.
 */
export const canPayNow = (order: ApiOrder): boolean =>
  order.orderStatus === 'ACCEPTED' ||
  order.orderStatus === 'IN_PROGRESS' ||
  order.orderStatus === 'COMPLETED';

const hasOpenRevision = (order: ApiOrder) =>
  Boolean(order.revisions?.some((revision) => !revision.completedAt));

function groupOf(order: ApiOrder): OrderGroup | null {
  if (order.orderStatus === 'CANCELLED') return null;
  if (order.orderStatus === 'PENDING') return 'PENDING';
  if (hasOpenRevision(order)) return 'REVISION';
  if (order.orderStatus === 'COMPLETED') return 'COMPLETE';
  return 'ACTIVE';
}

function markOf(order: ApiOrder, late: boolean): OrderMark {
  if (order.orderStatus === 'CANCELLED') return 'CANCEL';
  if (order.orderStatus === 'COMPLETED') return hasOpenRevision(order) ? 'REVISION' : 'COMPLETED';
  if (late) return 'LATE';
  if (order.orderStatus === 'PENDING') return 'PENDING';
  return 'ACTIVE';
}

/** The clock a row counts down: getting there first, then finishing the work. */
function deadlineOf(order: ApiOrder): string | null {
  const timing = order.timing;
  if (!timing) return null;
  return (timing.arrivedAt ? timing.finishBy : timing.arriveBy) ?? null;
}

/**
 * Who the other side is depends on who is looking: a client's orders are the
 * partner's name, a partner's and a specialist's are the client's.
 */
function counterpart(order: ApiOrder, viewer: Role | null) {
  const side = viewer === 'CLIENT' ? order.partner : order.client;
  const other = side?.user;
  return {
    userId: side?.userId ?? '',
    name: other?.name ?? other?.username ?? '',
    username: other?.username ?? '',
    photo: other?.profilePhoto ?? null,
  };
}

/**
 * The offer on this order, for the worker it was offered to. The backend
 * sends `myOfferExpiresAt` only to that person and only while the offer
 * stands, so its presence is the whole test (a reassignment offer arrives
 * reading as PENDING too).
 */
function offerOf(order: ApiOrder): OrderOffer | null {
  if (order.orderStatus !== 'PENDING' || !order.myOfferExpiresAt) return null;
  return { expiresAt: order.myOfferExpiresAt, isReassign: Boolean(order.isReassignOffer) };
}

/**
 * How many of this worker's other running jobs are booked for the very same day and window.
 *
 * Only a warning before they accept (master-web's `sameSlotOrders`): a team can take several at once, so
 * nothing is blocked — but each one still has to be reached on time, or every one of them counts as late.
 */
export function sameSlotCount(order: OrderSummary, others: OrderSummary[]): number {
  const day = order.scheduledAt?.slice(0, 10);
  const slot = order.timeSlot;
  if (!day || !slot) return 0;
  return others.filter(
    (other) =>
      other.id !== order.id &&
      (other.status === 'ACCEPTED' || other.status === 'IN_PROGRESS') &&
      other.scheduledAt?.slice(0, 10) === day &&
      other.timeSlot === slot
  ).length;
}

/** The month an order belongs to in the history: when it ended, not when it was booked. */
function finishedAtOf(order: ApiOrder): string | null {
  if (order.orderStatus === 'COMPLETED') return order.completedAt ?? order.updatedAt ?? null;
  if (order.orderStatus === 'CANCELLED') return order.updatedAt ?? null;
  return null;
}

export function toOrderSummary(order: ApiOrder, viewer: Role | null): OrderSummary {
  const other = counterpart(order, viewer);
  const booking = order.bookingDetail;
  const deadlineAt = deadlineOf(order);
  const running = order.orderStatus === 'ACCEPTED' || order.orderStatus === 'IN_PROGRESS';
  const late = running && Boolean(order.timing?.isLate);

  return {
    id: order.id,
    code: order.referenceCode,
    title: booking?.subServiceName ?? order.service?.name ?? '',
    status: order.orderStatus,
    group: groupOf(order),
    mark: markOf(order, late),
    amount: Number(order.totalPrice ?? 0),
    dueAmount: Number(order.dueAmount ?? 0),
    hasDue: hasMoneyDue(order),
    isPayable: canPayNow(order),
    scheduledAt: booking?.scheduledDate ?? null,
    timeSlot: booking?.timeSlot ?? null,
    finishedAt: finishedAtOf(order),
    counterpartUserId: other.userId,
    counterpartName: other.name,
    counterpartUsername: other.username,
    counterpartPhotoUrl: other.photo,
    deadlineAt: running ? deadlineAt : null,
    isLate: late,
    offer: offerOf(order),
  };
}
