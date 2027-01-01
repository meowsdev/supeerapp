import type { ServiceKind } from '@/features/catalog/catalog.types';

/**
 * A partner's **public page**: who they are, what they do and what people said — the same card the website
 * serves at `supeer.app/pro/<name>` (`master-backend/src/modules/partner-marketing`).
 *
 * Not `public-profile`, the small card inside a chat: that one needs an account and only opens for somebody
 * you share an order with. This one is open to anybody, so it carries nothing private — no number, no
 * address, no money.
 */

/** The badge a client reads. What decided it is not published with it. */
export type PartnerLevel = 'LEVEL_0' | 'LEVEL_1' | 'LEVEL_2' | 'TOP_RATED';

export const LEVEL_LABEL: Record<PartnerLevel, string> = {
  LEVEL_0: 'New partner',
  LEVEL_1: 'Level 1 partner',
  LEVEL_2: 'Level 2 partner',
  TOP_RATED: 'Top rated partner',
};

/** One thing this partner does: a sub-service of the catalog they have switched on. */
export type PartnerSkill = {
  id: string;
  name: string;
  nameBn: string | null;
  /** The main service it belongs to: what an order with them is placed against. */
  categoryId: string;
  /** Only an uploaded picture; empty is a skeleton, never a stand-in icon. */
  imageUrl: string | null;
  basePrice: number;
  /** One price, or a price that depends on how much work there turns out to be. */
  isFixedPrice: boolean;
};

/** What a partner wrote on their own page. VIDEO and AUDIO are always YouTube links. */
export type PartnerWorkKind = 'VIDEO' | 'AUDIO' | 'PROJECT';

export type PartnerWork = {
  kind: PartnerWorkKind;
  title: string;
  text: string;
  url: string | null;
};

export type PartnerShowcase = {
  about: string;
  introVideoUrl: string | null;
  works: PartnerWork[];
  links: { label: string; url: string }[];
};

/** A review on their page: what was said, never who said it. */
export type PartnerPageReview = {
  id: string;
  rating: number;
  comment: string | null;
  at: string | null;
  /** The client's first name alone, as every review list in the app names a reviewer. */
  reviewerName: string;
  reviewerPicture: string | null;
  /** The main service the review was given on; null on an order whose service is gone. */
  serviceName: string | null;
  serviceNameBn: string | null;
};

export type PartnerPage = {
  userId: string;
  username: string | null;
  name: string | null;
  companyName: string | null;
  profilePhoto: string | null;
  bio: string | null;
  kind: ServiceKind;
  rating: number;
  level: PartnerLevel;
  completedOrders: number;
  experienceYears: number;
  isAvailable: boolean;
  isVerified: boolean;
  isPayVerified: boolean;
  /** Their app or page is open with working data, so a message reaches them now. */
  isOnline: boolean;
  memberSince: string;
  skills: PartnerSkill[];
  showcase: PartnerShowcase;
  reviewCount: number;
  reviews: PartnerPageReview[];
};

/** What a partner calls themselves wins over their own name, as every order tab shows them. */
export const pageName = (page: Pick<PartnerPage, 'name' | 'companyName'>) =>
  page.companyName?.trim() || page.name?.trim() || 'Partner';
