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

/**
 * One service this person takes orders for (`GET /service-assignee/my-skills`).
 * The backend sends the whole service row with it, so the chip needs no
 * second call to the catalog.
 */
export type MySkill = {
  id: string;
  serviceId: string;
  isActive?: boolean;
  service?: { id: string; name: string; categoryId?: string | null } | null;
};

/** One upazila this partner travels to (`GET /partners/me/service-areas`). */
export type MyServiceArea = { districtId: number; upazilaId: number };

/**
 * One sub-service of the whole catalog (`GET /service/all`), which the skills
 * editor ticks. `categoryId` is the **main service** it sits under: the skill
 * a worker picks is that main service, and ticking it saves every sub-service
 * inside it, because an order is matched on sub-services (master-web's
 * `PartnerSkillsSection` does exactly this).
 */
export type CatalogSubService = {
  id: string;
  categoryId: string;
  name: string;
  isActive?: boolean;
};
