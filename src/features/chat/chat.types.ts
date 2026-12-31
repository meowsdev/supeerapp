/**
 * What every chat in the app is made of, whichever chat it is: an order's, the Inbox's own thread with one
 * partner, or Support. Anything that belongs to one of them alone stays with that feature.
 */

/** The backend's `MessageType` enum (prisma/schema.prisma). */
export const MESSAGE_TYPES = [
  'TEXT',
  'IMAGE',
  'VIDEO',
  'AUDIO',
  'FILE',
  'OFFER',
  'SYSTEM',
] as const;

export type MessageType = (typeof MESSAGE_TYPES)[number];

/** Who sent a message, as the backend nests them (the phone number never leaves the server). */
export type MessageSender = {
  id: string;
  name?: string | null;
  username?: string | null;
  displayName?: string | null;
  role?: string | null;
};

/** One chat message, exactly as `GET /chat/conversations/:id/messages` answers. */
export type ChatMessage = {
  id: string;
  sessionId: string;
  senderId: string;
  text?: string | null;
  fileUrl?: string | null;
  type: MessageType;
  isRead: boolean;
  createdAt: string;
  /** null = the General Chat tab; otherwise the order this message belongs to. */
  orderId?: string | null;
  sender?: MessageSender | null;
};

/** A conversation, by its id alone: what every message call carries. */
export type ChatSession = { id: string };

/** One person in a chat, and how far they have read it: the ticks on my own messages. */
export type ChatReadPerson = {
  userId: string;
  role: 'CLIENT' | 'PARTNER' | 'SPECIALIST' | 'COUNSELOR' | 'ADMIN';
  name: string | null;
  photoUrl: string | null;
  lastReadAt: string | null;
};
