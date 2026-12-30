/**
 * Paying, the two ways the web offers (docs/manual-bkash-payment.md,
 * docs/online-payment.md): a bKash Personal send money the office checks by
 * hand, and the SSLCommerz gateway beside it. Cash keeps its own path and
 * never comes through here.
 */

/** What the money is for. ORDER_ADVANCE also covers the client's Pay Now on a due. */
export type ManualPaymentPurpose = 'ORDER_COMPLETION' | 'ORDER_ADVANCE' | 'PARTNER_DUE';

export type ManualPaymentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/** The proof of a send money: nothing is paid until the office approves it. */
export type ManualPaymentProof = {
  purpose: ManualPaymentPurpose;
  orderId?: string;
  amount: number;
  tipAmount?: number;
  senderNumber: string;
  transactionId: string;
  screenshotUrl: string;
  note?: string;
};

/** One payment the signed-in person sent, and where it stands. */
export type MyManualPayment = {
  id: string;
  purpose: ManualPaymentPurpose;
  status: ManualPaymentStatus;
  orderId: string | null;
  amount: number;
  tipAmount: number;
  transactionId: string;
  screenshotUrl: string;
  reviewNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

/** One attempt to pay through the gateway. */
export type OnlinePaymentStatus = {
  /** INITIATED, PAID, FAILED or CANCELLED. */
  status: string;
  amount: number;
  orderId: string | null;
  failReason: string | null;
};

