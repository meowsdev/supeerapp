import { api } from '@/lib/api';

/** What one side writes about the other once a job is done. */
export type CreateReviewBody = {
  orderId: string;
  /** The stars this person is giving, 1–5. */
  clientRating: number;
  reviewComment?: string;
};

/**
 * Blind reviews (owner's rule): neither side sees the other's until both have
 * given one, or the window runs out. The backend holds that rule; this only
 * sends what was written.
 */
export const reviewService = {
  async create(body: CreateReviewBody): Promise<void> {
    await api.post('/partner-review', body);
  },
};
