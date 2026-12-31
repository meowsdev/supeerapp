/** The partner's own share link: the code goes in `supeer.app/r/<code>`. */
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

export const shareLinkOf = (shareCode: string) => `${SITE_URL}/r/${shareCode}`;
