/** What a notification is about. A new kind can arrive from the backend without a change here. */
export type NotificationType =
  | 'STATUS_REQUEST'
  | 'WITHDRAWAL'
  | 'ORDER'
  | 'PAYMENT'
  | 'KYC'
  | 'INFO'
  | (string & {});

/** One line of news for the signed-in person, kept with its own read mark (the bell). */
export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body?: string | null;
  orderId?: string | null;
  /** When they read it; null means unread. */
  readAt?: string | null;
  createdAt: string;
  order?: { referenceCode: string } | null;
};

/** One page of them, newest first, with the unread count beside them. */
export type NotificationsPage = {
  items: AppNotification[];
  hasMore: boolean;
  unreadCount: number;
};

/** The chips over the list; "All" is added by ChipRow itself. */
export const NOTIFICATION_FILTERS = ['Unread', 'Read'] as const;
export type NotificationFilter = (typeof NOTIFICATION_FILTERS)[number];

/**
 * Where a notification goes when it is tapped. The backend puts the same path
 * in a push message's `data.route`, so both doors open the same screen.
 */
export function notificationRoute(item: AppNotification): string | null {
  return item.orderId ? `/order/${item.orderId}` : null;
}
