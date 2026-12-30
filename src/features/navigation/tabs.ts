import {
  BubbleChatIcon,
  Mail01Icon,
  ShoppingBagCheckIcon,
  Store01Icon,
} from '@hugeicons/core-free-icons';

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
};

export const TABS: readonly TabDefinition[] = [
  { name: 'index', title: 'Services', icon: BubbleChatIcon },
  { name: 'orders', title: 'Orders', icon: ShoppingBagCheckIcon },
  { name: 'inbox', title: 'Inbox', icon: Mail01Icon, badge: 'notifications' },
  { name: 'shop', title: 'Shop', icon: Store01Icon, comingSoon: true },
];
