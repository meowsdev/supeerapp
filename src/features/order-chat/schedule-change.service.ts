import { api } from '@/lib/api';
import type { OrderScheduleChange } from './schedule-change.types';

/** Changing an order's visit day / hour, from the chat's + (owner, 2026-12-10). */
export const scheduleChangeService = {
  /** The hour windows a change may move to, served so nothing is hard-coded here. */
  async options(): Promise<string[]> {
    const { data } = await api.get<{ hourSlots: string[] }>('/orders/schedule-change/options');
    return data.hourSlots;
  },

  async list(orderId: string): Promise<OrderScheduleChange[]> {
    const { data } = await api.get<OrderScheduleChange[]>(`/orders/${orderId}/schedule-changes`);
    return data;
  },

  /** `timeSlot` is left out on a digital order: only its deadline day moves. */
  async request(
    orderId: string,
    body: { scheduledDate: string; timeSlot?: string; reason?: string }
  ): Promise<OrderScheduleChange> {
    const { data } = await api.post<OrderScheduleChange>(
      `/orders/${orderId}/schedule-changes`,
      body
    );
    return data;
  },

  async respond(changeId: string, approve: boolean): Promise<OrderScheduleChange> {
    const { data } = await api.patch<OrderScheduleChange>(
      `/orders/schedule-changes/${changeId}`,
      { approve }
    );
    return data;
  },
};
