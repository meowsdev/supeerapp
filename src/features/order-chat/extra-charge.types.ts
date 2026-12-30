export type ExtraChargeStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type ExtraChargeItem = { label: string; amount: string | number };

/**
 * Extra work the worker found on site. It joins the order's price only once
 * the client approves it — or, for a client who is not in the app, when the
 * backend's own timer runs out.
 */
export type ExtraChargeRequest = {
  id: string;
  orderId: string;
  items: ExtraChargeItem[];
  totalAmount: string | number;
  /** The bill at the moment the request was made. */
  previousTotal: string | number;
  status: ExtraChargeStatus;
  autoApproveAt?: string | null;
  isAutoApproved?: boolean;
  createdAt: string;
};
