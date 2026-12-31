import { api } from '@/lib/api';
import type { ChatReadPerson, ChatSession } from '@/features/chat/chat.types';

/**
 * What is an order's alone. Reading and sending in the conversation is every chat's job and lives in
 * `features/chat/chat.service.ts`; the order is a tab inside the conversation, which is what the `orderId`
 * passed to those calls means.
 */
export const orderChatService = {
  /**
   * The conversation this order is talked over in. The two sides reach it by
   * different doors, exactly as on the web: a client's own per-category
   * conversation is got (or started) from the service, while a partner,
   * specialist or staff member opens the one that belongs to the order.
   */
  async conversation(orderId: string, serviceId: string, isClient: boolean): Promise<ChatSession> {
    if (isClient) {
      const { data } = await api.post<ChatSession>('/chat/conversations', { serviceId });
      return data;
    }
    const { data } = await api.get<ChatSession>(`/chat/orders/${orderId}/conversation`);
    return data;
  },

  /**
   * Who is in this order's chat and how far each has read it, which is how a
   * message of mine knows whether it has been seen. The backend lists only
   * the people this viewer may see, the same as the header's avatar row.
   */
  async readState(orderId: string): Promise<ChatReadPerson[]> {
    const { data } = await api.get<{ sessionId: string | null; people: ChatReadPerson[] }>(
      `/chat/orders/${orderId}/read-state`
    );
    return data.people;
  },
};
