import {
  BubbleChatIcon,
  Mail01Icon,
  ShoppingBagCheckIcon,
  Store01Icon,
  Wallet01Icon,
} from '@hugeicons/core-free-icons';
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
  icon: typeof BubbleChatIcon;
  /** Shown, but faded: the screen behind it is not built yet. */
  comingSoon?: boolean;
  /** The unread count this tab carries on its corner. */
  badge?: 'notifications';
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
  { name: 'index', title: 'Services', icon: BubbleChatIcon, hiddenFor: ['PARTNER', 'SPECIALIST'] },
  { name: 'orders', title: 'Orders', icon: ShoppingBagCheckIcon },
  { name: 'inbox', title: 'Inbox', icon: Mail01Icon, badge: 'notifications' },
  { name: 'wallet', title: 'Wallet', icon: Wallet01Icon, onlyFor: ['PARTNER'] },
  { name: 'shop', title: 'Shop', icon: Store01Icon, comingSoon: true },
];

/** Whether this person's tab bar has that tab. A guest is in no role. */
export function tabShows(tab: TabDefinition, role: Role | null): boolean {
  if (tab.onlyFor) return role !== null && tab.onlyFor.includes(role);
  return !role || !tab.hiddenFor?.includes(role);
}
