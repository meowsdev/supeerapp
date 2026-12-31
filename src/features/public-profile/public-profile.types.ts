/**
 * One review someone was given, as the backend nests it
 * (`partner-review/received-reviews.ts`, stripped of the admin-only fields).
 * The order it was left on is its identity: a profile lists one review per order.
 */
export type ReceivedReview = {
  orderId: string;
  referenceCode: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  /** Who wrote it; null when that account has no name yet. */
  fromName: string | null;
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
