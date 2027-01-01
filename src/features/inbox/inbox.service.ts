import { api } from '@/lib/api';
import type { ChatSession } from '@/features/chat/chat.types';
import type { InboxThread } from './inbox.types';

export const inboxService = {
  /** My own threads, newest first, one per partner. */
  async threads(): Promise<InboxThread[]> {
    const { data } = await api.get<InboxThread[]>('/chat/conversations', {
      params: { direct: 'true' },
    });
    return data;
  },

  /** The thread with this partner, started the first time a message is sent in it. */
  async open(partnerId: string, serviceId?: string): Promise<ChatSession> {
    const { data } = await api.post<ChatSession>('/chat/direct', { partnerId, serviceId });
    return data;
  },
};
