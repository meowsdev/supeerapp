import { api } from '@/lib/api';
import type { NotificationsPage } from './notifications.types';
import type { PushRegistration } from './push';

/** Where a device token is handed to the backend, and taken back on logout. */
export const notificationsService = {
  async registerDevice(registration: PushRegistration): Promise<void> {
    await api.post('/notifications/devices', registration);
  },

  async unregisterDevice(token: string): Promise<void> {
    await api.delete(`/notifications/devices/${encodeURIComponent(token)}`);
  },

  /** The newest first; `before` is the createdAt of the last one shown. */
  async list(before?: string): Promise<NotificationsPage> {
    const { data } = await api.get<NotificationsPage>('/notifications', {
      params: before ? { before } : undefined,
    });
    return data;
  },

  async unreadCount(): Promise<number> {
    const { data } = await api.get<{ unreadCount: number }>('/notifications/unread-count');
    return data.unreadCount;
  },

  async markRead(id: string): Promise<void> {
    await api.post(`/notifications/${id}/read`);
  },

  async markAllRead(): Promise<void> {
    await api.post('/notifications/read-all');
  },

  /** Opening the order itself reads everything said about it. */
  async markOrderRead(orderId: string): Promise<void> {
    await api.post(`/notifications/order/${orderId}/read`);
  },
};
