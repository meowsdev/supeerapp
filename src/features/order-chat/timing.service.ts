import { api } from '@/lib/api';
import type { OrderTimeExtension } from './timing.types';

/**
 * On-time service (docs, owner 2026-11): arriving, the asks for more time and
 * the client's "they did not come" — master-web's own endpoints.
 */
export const timingService = {
  async extensions(orderId: string): Promise<OrderTimeExtension[]> {
    const { data } = await api.get<OrderTimeExtension[]>(`/orders/${orderId}/time-extensions`);
    return data;
  },

  /** The client answers one ask. No answer in 30 minutes is a yes, on the server. */
  async respondExtension(extensionId: string, accept: boolean): Promise<OrderTimeExtension> {
    const { data } = await api.patch<OrderTimeExtension>(
      `/orders/time-extensions/${extensionId}`,
      { accept }
    );
    return data;
  },

  /** The client says the partner never came; an admin decides. */
  async disputeArrival(orderId: string): Promise<void> {
    await api.post(`/orders/${orderId}/arrival-dispute`);
  },
};
