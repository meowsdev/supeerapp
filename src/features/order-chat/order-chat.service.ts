import { api } from '@/lib/api';
import { uploadVoice } from '@/lib/file-upload';
import { type PickedImage, uploadImage } from '@/lib/image-upload';
import type { RecordedVoice } from '@/hooks/useVoiceRecorder';
import type { ChatMessage, ChatReadPerson, ChatSession } from './order-chat.types';

/**
 * One order's chat. The conversation itself is the client's per-category one
 * the web already uses; the order is a tab inside it, which is what `orderId`
 * on every call means.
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

  /** This order's messages, newest first, as the backend returns them. */
  async messages(conversationId: string, orderId: string, limit = 50): Promise<ChatMessage[]> {
    const { data } = await api.get<ChatMessage[]>(
      `/chat/conversations/${conversationId}/messages`,
      { params: { orderId, limit } }
    );
    return data;
  },

  async send(conversationId: string, orderId: string, text: string): Promise<ChatMessage> {
    const { data } = await api.post<ChatMessage>('/chat/messages', {
      conversationId,
      orderId,
      text,
      type: 'TEXT',
    });
    return data;
  },

  /**
   * A photo, in the web's two steps: the picture is uploaded on its own, then
   * its path is sent as an IMAGE message with whatever was typed as a caption.
   */
  async sendImage(
    conversationId: string,
    orderId: string,
    picture: PickedImage,
    caption: string
  ): Promise<ChatMessage> {
    const fileUrl = await uploadImage('/uploads/chat-image', picture);
    const { data } = await api.post<ChatMessage>('/chat/messages', {
      conversationId,
      orderId,
      fileUrl,
      text: caption.trim() || undefined,
      type: 'IMAGE',
    });
    return data;
  },

  /**
   * A recorded voice message, in the same two steps as a photo: the recording
   * is uploaded, then its path is sent as an AUDIO message.
   */
  async sendVoice(
    conversationId: string,
    orderId: string,
    voice: RecordedVoice
  ): Promise<ChatMessage> {
    const fileUrl = await uploadVoice(voice);
    const { data } = await api.post<ChatMessage>('/chat/messages', {
      conversationId,
      orderId,
      fileUrl,
      type: 'AUDIO',
    });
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

  async markRead(conversationId: string): Promise<void> {
    await api.post(`/chat/conversations/${conversationId}/read`);
  },
};
