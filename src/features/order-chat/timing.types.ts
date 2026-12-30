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
