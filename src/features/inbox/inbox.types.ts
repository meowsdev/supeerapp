import type { ServiceKind } from '@/features/catalog/catalog.types';
import type { ChatMessage } from '@/features/chat/chat.types';

/**
 * The Inbox: who this person is talking to, and who they could talk to.
 *
 * "My Inbox" is their own threads, one per partner. Beside it the partner directory, which a signed-out
 * person may read and filter in full; only sending a message asks who they are.
 */

/** Which partners the directory is showing. ALL and DIGITAL answer the same today: only digital partners
 *  are built (owner, 2026-12-31), and Home & Field says so when it is picked. */
export type PartnerKindFilter = 'ALL' | ServiceKind;

/** What the directory answers for one partner: `GET /service/partners/discover`. Nothing private is in it. */
export type DirectoryPartner = {
  userId: string;
  name: string | null;
  /** Shown instead of the name when they gave one, as every order tab shows them. */
  companyName: string | null;
  profilePhoto: string | null;
  kind: ServiceKind;
  /** 0 means nobody has rated them yet: the card says "New". */
  rating: number;
  completedOrders: number;
  isAvailable: boolean;
  /** Their app is open with working data right now. The directory puts these partners first. */
  isOnline: boolean;
  skills: { id: string; name: string; nameBn?: string | null; categoryId: string }[];
  distanceKm: number | null;
};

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

/** What a partner calls themselves wins over their own name, as every order tab shows them. */
export const partnerName = (partner: Pick<DirectoryPartner, 'name' | 'companyName'>) =>
  partner.companyName?.trim() || partner.name?.trim() || 'Partner';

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
