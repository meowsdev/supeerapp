/**
 * The member's side of the Support chat, the same shapes master-web uses
 * (`types/support-chat.types.ts`). The office side (the staff directory, the
 * support lock, the unread-per-list counts) stays on the web: this app is for
 * Clients, Partners and Specialists.
 */

/** TEXT, or a voice message / photo / PDF (`fileUrl`). An older message has no type: TEXT. */
export type SupportMessageType = 'TEXT' | 'AUDIO' | 'IMAGE' | 'FILE' | 'CALL';

/** What to send: words, or a file already uploaded, with a caption (photo) or its name (PDF). */
export type SendSupportMessageInput = {
  text?: string;
  type?: SupportMessageType;
  fileUrl?: string;
};

export type SupportMessage = {
  id: string;
  text: string;
  type?: SupportMessageType;
  fileUrl?: string | null;
  createdAt: string;
  /** true = written by the platform's staff, false = by me. */
  fromSupport: boolean;
};

export type MySupportThread = {
  threadId: string | null;
  unreadCount: number;
  lastMessage: { text: string; type?: SupportMessageType; createdAt: string } | null;
};

/** How far Support has read my thread: what the ticks on my own messages say. */
export type SupportReadState = {
  otherReadAt: string | null;
};

/** Socket `supportNotification`: Support has written to me. */
export type SupportNotificationEvent = {
  threadId: string;
  messageId: string;
  fromSupport: boolean;
  preview: string;
  createdAt: string;
};

/**
 * What the Support chat calls itself: the picture, head and sub-head an admin
 * writes in Settings > Support, in both languages. The company profile is a
 * separate identity and never stands in for it — an empty field is a skeleton.
 */
export type SupportIdentity = {
  name: string;
  tagline: string;
  logoUrl: string | null;
};
