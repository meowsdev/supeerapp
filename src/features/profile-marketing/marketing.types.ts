/** The partner's own share link: their name if they have one, else their code. */
export interface ShareLink {
  shareCode: string;
  username: string | null;
  /** Their own find-me switch: off and clients stop finding them in the directory. */
  isDiscoverable: boolean;
}

/** What the link brought in over a window of days. */
export interface ProfileVisitStats {
  days: number;
  /** The link was pressed. */
  clicks: number;
  /** The page was really opened. */
  arrivals: number;
  /** They stayed past 15 seconds, so they read it. */
  views: number;
  /** Different people. */
  visitors: number;
  /** Arrived and left inside 15 seconds. */
  leftQuickly: number;
  bySource: { source: string; arrivals: number }[];
  byDay: { day: string; clicks: number; arrivals: number; views: number }[];
  link: ShareLink;
}

/** Where the website serves a profile. The app only ever builds a link to it, never opens it itself. */
export const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL ?? 'https://supeer.app';

/**
 * The link a partner hands out.
 *
 * **Their username when they have one** (`supeer.app/pro/rahim`), and their code when they do not
 * (`supeer.app/r/ab23cd45`) — the owner's rule, 2026-12-31. The code is a stranger's string that means
 * nothing and never changes; the name is theirs, so renaming the account renames the link with it.
 * Nobody is left without a link while their profile is still half filled in.
 *
 * Both addresses count the click and then open the same profile page, so the numbers do not care which
 * one was shared.
 */
export const shareLinkOf = (link: Pick<ShareLink, 'shareCode' | 'username'>): string => {
  const username = link.username?.trim();
  return username ? `${SITE_URL}/pro/${username}` : `${SITE_URL}/r/${link.shareCode}`;
};

/**
 * What a partner writes on their own public page, beside the facts the system already knows (owner,
 * 2027-01-01): their story, their self-introduction, their finished work and their links.
 *
 * **A video or a recording is a YouTube link and nothing else.** Nothing is uploaded: the backend refuses
 * any other address for those two kinds, so the page can always draw a preview of what is on it. A
 * project may carry any link, or none.
 */
export type PartnerWorkKind = 'VIDEO' | 'AUDIO' | 'PROJECT';

export interface PartnerWork {
  kind: PartnerWorkKind;
  title: string;
  text: string;
  url: string | null;
}

export interface PartnerShowcase {
  about: string;
  introVideoUrl: string | null;
  works: PartnerWork[];
  links: { label: string; url: string }[];
}

export const EMPTY_PARTNER_SHOWCASE: PartnerShowcase = {
  about: '',
  introVideoUrl: null,
  works: [],
  links: [],
};
