/** What `PATCH /auth/complete-profile` accepts; every field is optional there. */
export type CompleteProfileRequest = {
  fullName?: string;
  username?: string;
  districtId?: number | null;
  upazilaId?: number | null;
  profilePhoto?: string;
};

/** `GET /auth/username-available`: free, already taken, or not a valid handle. */
export type UsernameAnswer = {
  available: boolean;
  reason?: 'TAKEN' | 'INVALID';
};

/** One review on a profile: who gave it, on which order, and what they said. */
export type ReceivedReview = {
  reviewId?: string;
  orderId: string;
  referenceCode: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  fromName: string | null;
};

/**
 * `GET /partner-review/me/received`: what the profile shows under the details.
 * `totalAmount` is what a client has spent, and what a partner or specialist
 * has earned — the backend decides which by the role asking.
 */
export type MyActivity = {
  rating: number;
  count: number;
  completedOrders: number;
  totalAmount: number;
  reviews: ReceivedReview[];
};
