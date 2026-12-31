import { api } from '@/lib/api';
import type { ExpenseClaim, ExpenseItem } from './expense-claim.types';

/**
 * The parts and other costs of a finished job. The same endpoints master-web
 * calls, and nothing of this app's own: who may do what (a specialist sends,
 * the partner reviews, an admin approves) is the backend's decision.
 *
 * The admin's own two moves (approve, send back) are deliberately absent:
 * the office works on the web, and this app has three roles only.
 */
export const expenseClaimService = {
  /** Every claim on this order, with its history. */
  async list(orderId: string): Promise<ExpenseClaim[]> {
    const { data } = await api.get<ExpenseClaim[]>(`/orders/${orderId}/expense-claims`);
    return data;
  },

  /** The partner takes the costs (amounts may have changed) and passes them to an admin. */
  async partnerAccept(claimId: string, items: ExpenseItem[], note?: string): Promise<ExpenseClaim> {
    const { data } = await api.patch<ExpenseClaim>(
      `/orders/expense-claims/${claimId}/partner-accept`,
      { items, ...(note ? { note } : {}) }
    );
    return data;
  },

  /** The partner sends the specialist's costs back to them. */
  async partnerReturn(claimId: string, note?: string): Promise<ExpenseClaim> {
    const { data } = await api.patch<ExpenseClaim>(
      `/orders/expense-claims/${claimId}/partner-return`,
      note ? { note } : {}
    );
    return data;
  },

  /** The specialist fixes what the partner sent back and sends it to them again. */
  async resubmit(claimId: string, items: ExpenseItem[]): Promise<ExpenseClaim> {
    const { data } = await api.patch<ExpenseClaim>(
      `/orders/expense-claims/${claimId}/resubmit`,
      { items }
    );
    return data;
  },
};
