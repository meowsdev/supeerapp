/**
 * Every react-query key in one place, so invalidating after a mutation is
 * never a guess. Keys are arrays and always start with their feature's name.
 */
export const queryKeys = {
  session: ['session'] as const,

  orders: {
    all: ['orders'] as const,
    list: (status?: string) => ['orders', 'list', status ?? 'all'] as const,
    detail: (id: string) => ['orders', 'detail', id] as const,
    /** The prices a partner sent for a custom order, and the client's answer. */
    quotes: (id: string) => ['orders', 'quotes', id] as const,
  },

  catalog: {
    all: ['catalog'] as const,
    groups: ['catalog', 'groups'] as const,
    services: (groupId?: string) => ['catalog', 'services', groupId ?? 'all'] as const,
    service: (id: string) => ['catalog', 'service', id] as const,
    package: (id: string) => ['catalog', 'package', id] as const,
    serviceReviews: (id: string) => ['catalog', 'service', id, 'reviews'] as const,
  },

  placement: {
    all: ['placement'] as const,
    catalog: ['placement', 'catalog'] as const,
    quote: (mainServiceId: string, items: unknown) =>
      ['placement', 'quote', mainServiceId, items] as const,
    notice: ['placement', 'notice'] as const,
  },

  locations: {
    districts: ['locations', 'districts'] as const,
    upazilas: (districtId: number | null) => ['locations', 'upazilas', districtId] as const,
  },

  chat: {
    all: ['chat'] as const,
    thread: (id: string) => ['chat', 'thread', id] as const,
    /** The conversation an order is talked over in, and that order's messages. */
    conversation: (orderId: string) => ['chat', 'conversation', orderId] as const,
    messages: (conversationId: string, orderId: string) =>
      ['chat', 'messages', conversationId, orderId] as const,
  },

  support: {
    all: ['support'] as const,
    /** My own thread, opened (and made) the first time Support is shown. */
    thread: ['support', 'thread'] as const,
    /** My unread count, for the dot on the Support row. */
    mine: ['support', 'mine'] as const,
    messages: (threadId: string) => ['support', 'messages', threadId] as const,
    readState: (threadId: string) => ['support', 'read-state', threadId] as const,
    /** What Support calls itself: the admin's picture, head and sub-head. */
    identity: ['support', 'identity'] as const,
  },

  profile: {
    all: ['profile'] as const,
    activity: ['profile', 'activity'] as const,
    username: (value: string) => ['profile', 'username', value] as const,
  },

  payment: {
    all: ['payment'] as const,
    bkashNumber: ['payment', 'bkash-number'] as const,
    mine: (orderId?: string) => ['payment', 'mine', orderId ?? 'all'] as const,
    gatewayOn: ['payment', 'gateway-on'] as const,
  },

  notifications: {
    all: ['notifications'] as const,
    /** The bell's list, a page at a time. */
    list: ['notifications', 'list'] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
  },
} as const;
