import { api } from '@/lib/api';

/** One of the partner's own specialists, as the order's picker lists them. */
export type OrderSpecialistOption = {
  id: string;
  userId: string;
  name: string | null;
  profilePhoto?: string | null;
  expertise?: string | null;
  /** Already the one on this order. */
  isAssigned?: boolean;
};

/**
 * Who of the partner's team works this order (`GET/PUT /orders/:id/specialist`).
 * Only a partner may ask: a specialist does not pick who does the job.
 */
export const orderSpecialistService = {
  async list(orderId: string): Promise<OrderSpecialistOption[]> {
    const { data } = await api.get<OrderSpecialistOption[]>(`/orders/${orderId}/specialist`);
    return data;
  },

  /** null takes the specialist off the order again. */
  async set(orderId: string, specialistId: string | null): Promise<void> {
    await api.put(`/orders/${orderId}/specialist`, { specialistId });
  },
};
