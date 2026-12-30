/** One review someone was given, as the backend nests it. */
export type ReceivedReview = {
  id: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  byName?: string | null;
};

/**
 * What a chat may show about one of its people (`GET /public-profile/:userId`):
 * never a phone number, an address or any money.
 */
export type PublicProfile = {
  id: string;
  name: string | null;
  profilePhoto: string | null;
  role: string;
  /** The number is verified by OTP. */
  isVerified?: boolean;
  /** Paid verification on top of it. */
  isPayVerified?: boolean;
  /** Still signed in; false fades the tick. */
  isLoggedIn?: boolean;
  /** Connected right now, so a message reaches them. */
  isOnline?: boolean;
  /** Null for staff. */
  stats: {
    rating: number;
    count: number;
    completedOrders: number;
    reviews: ReceivedReview[];
  } | null;
  services: { id: string; name: string; nameBn: string | null }[];
};
