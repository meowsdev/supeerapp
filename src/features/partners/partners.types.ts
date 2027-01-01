import type { ServiceKind } from '@/features/catalog/catalog.types';

/**
 * The partner directory: who does this work, so a client can read them and write to them first.
 *
 * It lives beside the catalog on the first tab — the same screen, the other half of the toggle
 * (owner, 2027-01-01). A signed-out person may read and filter the whole of it; only the message
 * at the end asks who they are.
 */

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

/** What a partner calls themselves wins over their own name, as every order tab shows them. */
export const partnerName = (partner: Pick<DirectoryPartner, 'name' | 'companyName'>) =>
  partner.companyName?.trim() || partner.name?.trim() || 'Partner';
