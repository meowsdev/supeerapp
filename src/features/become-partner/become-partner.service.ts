import { api } from '@/lib/api';

export type KycStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/** Where one person's verification stands; null before they have started one. */
export type MyKyc = {
  kyc: { id: string; status: KycStatus; rejectionReason?: string | null } | null;
  /** Approved, or a partner from before the verification was asked for. */
  canReceiveOrders: boolean;
  hasServiceAreas: boolean;
};

/**
 * Becoming a partner on the same number (docs/permanent-partners.md,
 * `partner-kyc`). Starting is safe to repeat: the backend gives back the
 * application that is already there.
 */
export const becomePartnerService = {
  /** Where it stands. A 404 means nothing has been started yet. */
  async mine(): Promise<MyKyc | null> {
    try {
      const { data } = await api.get<MyKyc>('/partner-kyc/me');
      return data;
    } catch {
      return null;
    }
  },

  async start(): Promise<MyKyc> {
    const { data } = await api.post<MyKyc>('/partner-kyc/apply', {});
    return data;
  },
};
