import { api } from '@/lib/api';
import { type PickedFile, uploadFile, uploadVoice } from '@/lib/file-upload';
import type { RecordedVoice } from '@/hooks/useVoiceRecorder';
import { uploadImage, type PickedImage } from '@/lib/image-upload';
import type {
  MySupportThread,
  SendSupportMessageInput,
  SupportIdentity,
  SupportMessage,
  SupportReadState,
} from './support.types';

/** How many messages one page of the history holds, as the order chat reads it. */
export const SUPPORT_PAGE_SIZE = 30;

/**
 * The member's own Support thread, against the very endpoints master-web calls
 * (`services/support-chat.service.ts`). Nothing was added to the backend for
 * the app.
 */
export const supportService = {
  /** My thread id and unread count (no thread yet: `threadId` null). */
  mine: async () => (await api.get<MySupportThread>('/support-chat/me')).data,

  /** My thread, made the first time Support is opened. */
  openOwnThread: async () => (await api.post<{ threadId: string }>('/support-chat/me')).data,

  /** Oldest first: the newest page, or the ones older than message `before` (scrolling up). */
  messages: async (threadId: string, before?: string) =>
    (
      await api.get<SupportMessage[]>(`/support-chat/threads/${threadId}/messages`, {
        params: { limit: SUPPORT_PAGE_SIZE, ...(before ? { before } : {}) },
      })
    ).data,

  /** A plain string is a text message; otherwise a file that is already uploaded. */
  send: async (threadId: string, input: string | SendSupportMessageInput) =>
    (
      await api.post<SupportMessage>(
        `/support-chat/threads/${threadId}/messages`,
        typeof input === 'string' ? { text: input } : input
      )
    ).data,

  /** A photo: uploaded first, then sent as an IMAGE message with whatever was typed as its caption. */
  sendImage: async (threadId: string, picture: PickedImage, caption: string) => {
    const fileUrl = await uploadImage('/uploads/chat-image', picture);
    return supportService.send(threadId, {
      type: 'IMAGE',
      fileUrl,
      text: caption.trim() || undefined,
    });
  },

  /** A PDF: uploaded, then sent as a FILE message whose text is its name, as on the web. */
  sendDocument: async (threadId: string, file: PickedFile) => {
    const fileUrl = await uploadFile('/uploads/chat-document', 'file', file);
    return supportService.send(threadId, { type: 'FILE', fileUrl, text: file.name.slice(0, 200) });
  },

  /** A recorded voice message: uploaded, then sent as an AUDIO message. */
  sendVoice: async (threadId: string, voice: RecordedVoice) => {
    const fileUrl = await uploadVoice(voice);
    return supportService.send(threadId, { type: 'AUDIO', fileUrl });
  },

  /** Chat ticks: how far Support has read this thread. */
  readState: async (threadId: string) =>
    (await api.get<SupportReadState>(`/support-chat/threads/${threadId}/read-state`)).data,

  markRead: async (threadId: string) => {
    await api.post(`/support-chat/threads/${threadId}/read`);
  },

  /**
   * What Support calls itself, from the company profile's showcase. The two
   * languages are both sent; the hook picks one. A field an admin has not
   * written is empty, and the screen shows a skeleton in its place.
   */
  identity: async (): Promise<SupportIdentity & { nameBn: string; taglineBn: string }> => {
    const { data } = await api.get<{
      showcase?: {
        support?: {
          name?: string;
          tagline?: string;
          nameBn?: string;
          taglineBn?: string;
          logoUrl?: string | null;
        };
      };
    }>('/company-profile');
    const support = data.showcase?.support;
    return {
      name: support?.name ?? '',
      tagline: support?.tagline ?? '',
      nameBn: support?.nameBn ?? '',
      taglineBn: support?.taglineBn ?? '',
      logoUrl: support?.logoUrl ?? null,
    };
  },
};
