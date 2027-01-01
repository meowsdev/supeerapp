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
    /** The asks for more time on one order. */
    timeExtensions: (id: string) => ['orders', 'time-extensions', id] as const,
    /** Extra work found on site, waiting for the client's answer. */
    extraCharges: (id: string) => ['orders', 'extra-charges', id] as const,
    /** Moves of an order's visit day / hour, and the hours one may move to. */
    scheduleChanges: (id: string) => ['orders', 'schedule-changes', id] as const,
    scheduleHours: ['orders', 'schedule-hours'] as const,
    /** A digital order's handed-over work. */
    deliveries: (id: string) => ['orders', 'deliveries', id] as const,
    /** The parts and costs of a finished job, and where each claim stands. */
    expenseClaims: (id: string) => ['orders', 'expense-claims', id] as const,
    /** Every move this order's status made. */
    specialists: (orderId: string) => ['orders', orderId, 'specialists'] as const,
    statusLog: (id: string) => ['orders', 'status-log', id] as const,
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
    /** One tab of a conversation: an order's, or the conversation's own thread when there is no order. */
    messages: (conversationId: string, orderId?: string) =>
      ['chat', 'messages', conversationId, orderId ?? null] as const,
    /** Who is in an order's chat and how far each has read it. */
    readState: (orderId: string) => ['chat', 'read-state', orderId] as const,
  },

  inbox: {
    all: ['inbox'] as const,
    /** My own threads, one per partner I am talking to. */
    threads: ['inbox', 'threads'] as const,
    /** One of those threads, by the partner it is with. */
    thread: (partnerId: string) => ['inbox', 'thread', partnerId] as const,
  },

  partners: {
    all: ['partners'] as const,
    /** The partner directory on the first tab, narrowed by what is picked in the filters. */
    directory: (filters: {
      kind?: string;
      categoryId?: string;
      serviceId?: string;
      search?: string;
    }) => ['partners', 'directory', filters] as const,
    /** One partner's public page: who they are, what they do, what people said. */
    page: (userId: string) => ['partners', 'page', userId] as const,
    /** The sub-services of one category: the "All Services" list. */
    services: (categoryId: string) => ['partners', 'services', categoryId] as const,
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

  becomePartner: {
    all: ['become-partner'] as const,
    /** Where my own partner application stands. */
    mine: ['become-partner', 'mine'] as const,
  },

  company: {
    all: ['company'] as const,
    /** Who the company is: the name, the mark, the hotline and the links. */
    profile: ['company', 'profile'] as const,
    /** The store reviews an admin copied onto the company profile. */
    reviews: ['company', 'reviews'] as const,
  },

  sitePages: {
    all: ['site-pages'] as const,
    /** One of the site's written pages: terms, privacy, refund and the rest. */
    one: (key: string) => ['site-pages', key] as const,
  },

  publicProfile: {
    all: ['public-profile'] as const,
    /** What a chat may show about one of its people. */
    one: (userId: string) => ['public-profile', userId] as const,
  },

  profile: {
    all: ['profile'] as const,
    activity: ['profile', 'activity'] as const,
    /** The partner's share link and what it brought in, over that many days. */
    marketing: (days: number) => ['profile', 'marketing', days] as const,
    /** What the partner wrote on their own public page (owner, 2027-01-01). */
    myPage: () => ['profile', 'my-page'] as const,
    /** The services a worker offers, and the upazilas they travel to. */
    skills: ['profile', 'skills'] as const,
    areas: ['profile', 'areas'] as const,
    /** Every sub-service of the catalog, which the skills editor ticks. */
    catalogSubServices: ['profile', 'catalog-sub-services'] as const,
    username: (value: string) => ['profile', 'username', value] as const,
  },

  payment: {
    all: ['payment'] as const,
    bkashNumber: ['payment', 'bkash-number'] as const,
    mine: (orderId?: string) => ['payment', 'mine', orderId ?? 'all'] as const,
    gatewayOn: ['payment', 'gateway-on'] as const,
  },

  earnings: {
    all: ['earnings'] as const,
    /** What the worker owes and is owed. */
    wallet: ['earnings', 'wallet'] as const,
    /** Totals, the last six months and the newest finished jobs. */
    summary: ['earnings', 'summary'] as const,
    /** Their own withdrawal requests. */
    withdrawals: ['earnings', 'withdrawals'] as const,
  },

  notifications: {
    all: ['notifications'] as const,
    /** The bell's list, a page at a time. */
    list: ['notifications', 'list'] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
  },
} as const;
