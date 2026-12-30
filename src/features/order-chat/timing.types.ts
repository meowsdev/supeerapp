/** Where an order stands on the clock, as the backend names the phases. */
export type TimingPhase = 'WAITING' | 'ARRIVED' | 'DONE';

/** The clock of one order: when they must come, when the work must be done. */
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

export type TimeExtensionKind = 'ARRIVAL' | 'WORK';
export type TimeExtensionStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'AUTO_ACCEPTED';

/** A worker's ask for more time; the client answers, or it is accepted on its own. */
export type OrderTimeExtension = {
  id: string;
  orderId: string;
  kind: TimeExtensionKind;
  minutes: number;
  reason: string;
  status: TimeExtensionStatus;
  requestedByName: string | null;
  respondedAt: string | null;
  autoAcceptAt: string;
  createdAt: string;
};

export const EXTENSION_STATUS_LABEL: Record<TimeExtensionStatus, string> = {
  PENDING: 'Waiting for an answer',
  ACCEPTED: 'Accepted',
  DECLINED: 'Declined',
  AUTO_ACCEPTED: 'Accepted automatically, nobody answered',
};
