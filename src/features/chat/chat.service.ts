import { api } from '@/lib/api';
import { uploadVoice } from '@/lib/file-upload';
import { type PickedImage, uploadImage } from '@/lib/image-upload';
import type { RecordedVoice } from '@/hooks/useVoiceRecorder';
import type { ChatMessage } from './chat.types';

/**
 * Reading and writing one conversation, whichever chat it belongs to. `orderId` is the order whose tab the
 * message is in; left out, it is the conversation's own thread -- which is all a direct thread with a partner
 * ever has, and what the backend calls General Chat.
 */
export const chatService = {
  /** The conversation's messages, newest first, as the backend returns them. */
  async messages(
    conversationId: string,
    orderId?: string | null,
    limit = 50
  ): Promise<ChatMessage[]> {
    const { data } = await api.get<ChatMessage[]>(
      `/chat/conversations/${conversationId}/messages`,
      { params: { orderId: orderId ?? undefined, limit } }
    );
    return data;
  },

  async send(
    conversationId: string,
    orderId: string | null | undefined,
    text: string
  ): Promise<ChatMessage> {
    const { data } = await api.post<ChatMessage>('/chat/messages', {
      conversationId,
      orderId: orderId ?? undefined,
      text,
      type: 'TEXT',
    });
    return data;
  },

  /**
   * A photo, in the web's two steps: the picture is uploaded on its own, then its path is sent as an IMAGE
   * message with whatever was typed as a caption.
   */
  async sendImage(
    conversationId: string,
    orderId: string | null | undefined,
    picture: PickedImage,
    caption: string
  ): Promise<ChatMessage> {
    const fileUrl = await uploadImage('/uploads/chat-image', picture);
    const { data } = await api.post<ChatMessage>('/chat/messages', {
      conversationId,
      orderId: orderId ?? undefined,
      fileUrl,
      text: caption.trim() || undefined,
      type: 'IMAGE',
    });
    return data;
  },

  /** A recorded voice message, in the same two steps as a photo. */
  async sendVoice(
    conversationId: string,
    orderId: string | null | undefined,
    voice: RecordedVoice
  ): Promise<ChatMessage> {
    const fileUrl = await uploadVoice(voice);
    const { data } = await api.post<ChatMessage>('/chat/messages', {
      conversationId,
      orderId: orderId ?? undefined,
      fileUrl,
      type: 'AUDIO',
    });
    return data;
  },

  /** PATCH, not POST: the backend's route is a PATCH, and it is what master-web has always sent. */
  async markRead(conversationId: string): Promise<void> {
    await api.patch(`/chat/conversations/${conversationId}/read`);
  },
};
