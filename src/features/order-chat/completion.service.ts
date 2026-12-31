import { api } from '@/lib/api';

/** One thing the worker spent on the job; an admin approves the amounts. */
export type ExpenseItem = { label: string; amount: number };

/** What "Work Complete" sends: how it was paid, the bill, the tip and the costs. */
export type CompleteOrderBody = {
  paymentMode: 'CASH' | 'ONLINE';
  /** Cash only: what the client handed over on top of the bill. */
  tipAmount?: number;
  /** Cash only: the bill the job was really finished for. */
  billAmount?: number;
  note?: string;
  expenses?: ExpenseItem[];
  /** Digital work only, and required for it: the finished work's link. */
  deliveryLink?: string;
  deliveryNote?: string;
};

/** What "Revision Done" sends: why it came back, and whose fault it was. */
export type FinishRevisionBody = {
  reason: string;
  wasQualityIssue: boolean;
  paymentMode?: 'CASH' | 'ONLINE';
  expenses?: ExpenseItem[];
};

/**
 * Finishing a job: master-web's own two endpoints. A cash completion goes to
 * an admin to check before the money counts; an online one waits for the
 * client to pay. Nothing here decides that — the backend does.
 */
export const completionService = {
  async complete(orderId: string, body: CompleteOrderBody): Promise<void> {
    await api.post(`/orders/${orderId}/complete`, body);
  },

  async finishRevision(orderId: string, body: FinishRevisionBody): Promise<void> {
    await api.post(`/orders/${orderId}/finish-revision`, body);
  },

  /**
   * Accept an order that owes nothing — master-web's "Accept — already paid".
   *
   * **Only ever called with ৳0 left to pay.** Behind `/orders/:id/pay-online` is a simulator that approves
   * any charge without taking money (`order-completion/payment-gateway.ts`), so it may close a bill that is
   * already settled and nothing else. Real money goes to SSLCommerz or to the office's bKash.
   */
  async acceptWithNothingDue(orderId: string): Promise<void> {
    await api.post(`/orders/${orderId}/pay-online`, { method: 'BKASH', tipAmount: 0 });
  },
};
