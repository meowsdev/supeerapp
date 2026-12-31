import { api } from '@/lib/api';
import type { ExtraChargeRequest } from './extra-charge.types';

/** Extra work found on site, and the client's answer — master-web's own endpoints. */
export const extraChargeService = {
  async list(orderId: string): Promise<ExtraChargeRequest[]> {
    const { data } = await api.get<ExtraChargeRequest[]>(`/orders/${orderId}/extra-charges`);
    return data;
  },

  /** The worker asks the client to pay for work found on site. */
  async create(
    orderId: string,
    items: { label: string; amount: number }[]
  ): Promise<ExtraChargeRequest> {
    const { data } = await api.post<ExtraChargeRequest>(`/orders/${orderId}/extra-charges`, {
      items,
    });
    return data;
  },

  async approve(requestId: string): Promise<ExtraChargeRequest> {
    const { data } = await api.patch<ExtraChargeRequest>(
      `/orders/extra-charges/${requestId}/approve`
    );
    return data;
  },

  async reject(requestId: string): Promise<ExtraChargeRequest> {
    const { data } = await api.patch<ExtraChargeRequest>(
      `/orders/extra-charges/${requestId}/reject`
    );
    return data;
  },
};
