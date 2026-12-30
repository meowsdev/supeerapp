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
  /** What is still owed on this order. The one number that says money is due. */
  dueAmount?: string | number | null;
  advancePaid?: string | number | null;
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
  /** A hold / cancel waiting for staff. The backend sends at most one. */
  statusRequests?: { id: string; toStatus?: string | null; onHold?: boolean | null }[] | null;
  /** The clock: when they must arrive, when the work must be done, and whether it is already late. */
  timing?: {
    arriveBy?: string | null;
    arrivedAt?: string | null;
    finishBy?: string | null;
    isLate?: boolean;
  } | null;
  /** Each part of the bill paid early, oldest first, as its own receipt. */
  advancePayments?: OrderAdvancePayment[] | null;
  /** A completed order sent back for a fix; the open one is the one without `completedAt`. */
  revisions?: OrderRevision[] | null;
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
    /** The priced lines, frozen when the order was placed. */
    priceBreakdown?: { label: string; count: number; amount: string | number }[] | null;
  } | null;

  /*
   * What the details panel adds on top of what a row needs. All optional: the
   * list endpoint sends them too, and an older backend simply sends fewer.
   */
  /** False while the order is only offered: the partner on the row is a stand-in. */
  isAccepted?: boolean;
  /** CLIENT, PARTNER or ADMIN — who placed it. */
  createdByRole?: string | null;
  createdBy?: { name?: string | null } | null;
  /** The whole number of a client who never verified by OTP, for the worker on this order. */
  clientPhoneForWorker?: string | null;
  completedAt?: string | null;
  updatedAt?: string;
  /** CASH or ONLINE, once the bill is settled. */
  paymentMode?: string | null;
  tipAmount?: string | number | null;
  /** The client's review of the partner, once it is theirs to see (blind reviews). */
  partnerReview?: { clientRating: number; reviewComment?: string | null } | null;
  /** The partner's review of the client. */
  clientRating?: { rating: number; comment?: string | null } | null;
};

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
  const other = viewer === 'CLIENT' ? order.partner?.user : order.client?.user;
  return {
    name: other?.name ?? other?.username ?? '',
    username: other?.username ?? '',
    photo: other?.profilePhoto ?? null,
  };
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
    counterpartName: other.name,
    counterpartUsername: other.username,
    counterpartPhotoUrl: other.photo,
    deadlineAt: running ? deadlineAt : null,
    isLate: late,
  };
}
