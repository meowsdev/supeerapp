import { api } from '@/lib/api';
import type { ApiOrder } from '@/features/orders/orders.types';

/**
 * Moving a held order's follow-up with the client. The same endpoint master-web's `FollowUpPicker` calls for a
 * running hold; the staff route beside it (`/order-assignment/:id/follow-up`, for an Unassigned order with no
 * partner) is the office's and is deliberately not here.
 */
export const followUpService = {
  async set(orderId: string, date: string, slot: string): Promise<ApiOrder> {
    const { data } = await api.patch<ApiOrder>(`/orders/${orderId}/follow-up`, { date, slot });
    return data;
  },
};
