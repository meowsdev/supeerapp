import type { TabIconName } from './TabIcon';
import type { Role } from '@/types/role.types';

/**
 * The tab bar, one list for every role and for a guest too. There is no
 * per-role route tree: three copies of a tab would mean three copies of every
 * screen behind it, and a phone loads one bundle, so the copies cost speed.
 */
export type TabDefinition = {
  /** The route file inside app/(tabs). */
  name: string;
  /** English is the key; the Bangla line lives in messages/bn.json. */
  title: string;
  /** Which of the owner's two drawings this tab wears (`TabIcon`). */
  icon: TabIconName;
  /** The unread count this tab carries on its corner. */
  badge?: 'messages';
  /**
   * The roles this tab is not for. A worker has no catalog to buy from, so
   * Services is not theirs (owner, 2026-12-30); a guest, who is in no role,
   * keeps every tab.
   */
  hiddenFor?: readonly Role[];
  /**
   * The only roles this tab is for. A guest, who is in no role, does not get
   * it either: the wallet is a worker's own money (owner, 2026-12-30).
   */
  onlyFor?: readonly Role[];
};

export const TABS: readonly TabDefinition[] = [
  { name: 'index', title: 'Services', icon: 'services', hiddenFor: ['PARTNER', 'SPECIALIST'] },
  { name: 'orders', title: 'Orders', icon: 'orders' },
  { name: 'inbox', title: 'Inbox', icon: 'inbox', badge: 'messages' },
  { name: 'wallet', title: 'Wallet', icon: 'wallet', onlyFor: ['PARTNER'] },
  /* Shop looks like any other tab; what is not built yet is said by the screen it opens
     (`MarketplaceSoonScreen`), not by a faded mark on the bar (owner, 2027-01-01). */
  { name: 'shop', title: 'Shop', icon: 'shop' },
];

/** Whether this person's tab bar has that tab. A guest is in no role. */
export function tabShows(tab: TabDefinition, role: Role | null): boolean {
  if (tab.onlyFor) return role !== null && tab.onlyFor.includes(role);
  return !role || !tab.hiddenFor?.includes(role);
}
