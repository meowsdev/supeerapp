import type { ChatMessage } from '@/features/chat/chat.types';

/**
 * The Inbox: the threads this person is in, one per partner.
 *
 * Who they *could* talk to is not here any more (owner, 2027-01-01): the partner directory lives on
 * the first tab, beside the catalog (`features/partners`).
 */

/** One of the person's own threads: `GET /chat/conversations?direct=true`. */
export type InboxThread = {
  id: string;
  updatedAt: string;
  unreadCount: number;
  lastMessage: Pick<
    ChatMessage,
    'id' | 'text' | 'type' | 'createdAt' | 'senderId' | 'isRead'
  > | null;
  clientUser: { id: string; name: string | null; profilePhoto?: string | null } | null;
  partnerUser: { id: string; name: string | null; profilePhoto?: string | null } | null;
};

/**
 * Who the thread is with, which depends on who is looking: a client's threads are with partners, and a
 * partner's are with their clients.
 */
export function otherSide(thread: InboxThread, viewerId: string | undefined) {
  const viewerIsClient = thread.clientUser?.id === viewerId;
  const other = viewerIsClient ? thread.partnerUser : thread.clientUser;
  return {
    id: other?.id ?? '',
    // An account with no name yet is called by what it is in this thread (owner, 2026-12-31): a partner's
    // list names a nameless client "Client", never "Partner" — which is what the one fallback used to say.
    name: other?.name?.trim() || (viewerIsClient ? 'Partner' : 'Client'),
    photoUrl: other?.profilePhoto ?? null,
  };
}
