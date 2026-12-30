import { api } from '@/lib/api';
import type {
  NewWithdrawal,
  PartnerEarnings,
  WalletSummary,
  WithdrawalRequest,
} from './earnings.types';

/** A Partner's or Specialist's own money, the endpoints master-web already uses. */
export const earningsService = {
  /** What they owe and what they are owed. */
  async wallet(): Promise<WalletSummary> {
    const { data } = await api.get<WalletSummary>('/partner-wallet/me');
    return data;
  },

  /** Totals, the last six months and the newest finished jobs. */
  async earnings(): Promise<PartnerEarnings> {
    const { data } = await api.get<PartnerEarnings>('/partner-wallet/me/earnings');
    return data;
  },

  /** Their own withdrawal requests, newest first. */
  async withdrawals(): Promise<WithdrawalRequest[]> {
    const { data } = await api.get<WithdrawalRequest[]>('/partner-wallet/me/withdrawals');
    return data;
  },

  /** Asking holds the amount out of the balance at once; an admin sends it. */
  async requestWithdrawal(input: NewWithdrawal): Promise<WithdrawalRequest> {
    const { data } = await api.post<WithdrawalRequest>('/partner-wallet/me/withdrawals', input);
    return data;
  },

  /** Take back a request that is still waiting; the amount returns. */
  async cancelWithdrawal(id: string): Promise<WithdrawalRequest> {
    const { data } = await api.post<WithdrawalRequest>(
      `/partner-wallet/me/withdrawals/${id}/cancel`,
    );
    return data;
  },
};
