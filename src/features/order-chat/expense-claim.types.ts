/** One cost: what it was for, and how much. */
export type ExpenseItem = { label: string; amount: number };

/**
 * Where a claim is now (master-web's `expense-claim.types.ts`, word for word):
 * PARTNER_REVIEW with the partner — a specialist sent it, or an admin sent it back;
 * RETURNED_TO_SPECIALIST the partner sent it back to be fixed;
 * PENDING with the admin; APPROVED done, and taken out of the commission.
 * REJECTED only exists on claims from before this flow, when a rejection ended the claim.
 */
export type ExpenseClaimStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'PARTNER_REVIEW'
  | 'RETURNED_TO_SPECIALIST';

/** One step of the claim's journey: who did what, with the amounts as they stood then. */
export type ExpenseClaimStep = {
  action:
    | 'SUBMITTED'
    | 'RESUBMITTED'
    | 'PARTNER_ACCEPTED'
    | 'PARTNER_RETURNED'
    | 'ADMIN_RETURNED'
    | 'ADMIN_APPROVED';
  byRole: 'SPECIALIST' | 'PARTNER' | 'ADMIN';
  /** Who did it; empty when it approved itself (the partner's hour ran out). */
  byId?: string;
  items: ExpenseItem[];
  total: number;
  note: string | null;
  at: string;
};

/** Parts and costs of a finished job: specialist → partner → admin, and back when someone wants a change. */
export type ExpenseClaim = {
  id: string;
  orderId: string;
  /** The amounts as they stand now — whoever touched them last. */
  items: ExpenseItem[];
  claimedTotal: string | number;
  /** Sent by a specialist, so it reaches the partner first and can be sent back to them. */
  isFromSpecialist?: boolean;
  /** Every step so far, oldest first. Empty on older claims. */
  history?: ExpenseClaimStep[];
  /** The partner's last note, to the specialist or to the admin. */
  partnerNote?: string | null;
  /** What the admin approved; set once approved. */
  approvedItems?: ExpenseItem[] | null;
  approvedTotal?: string | number | null;
  status: ExpenseClaimStatus;
  /** The admin's last note, sending it back or approving it. */
  reviewNote?: string | null;
  reviewedAt?: string | null;
  /** The order's commission before and after the approval. */
  commissionBefore?: string | number | null;
  commissionAfter?: string | number | null;
  createdAt: string;
};

/** The claim this person is being waited on for, or none. */
export function claimWaitingFor(
  claims: ExpenseClaim[],
  role: 'PARTNER' | 'SPECIALIST'
): ExpenseClaim | undefined {
  const waitingOn: ExpenseClaimStatus =
    role === 'PARTNER' ? 'PARTNER_REVIEW' : 'RETURNED_TO_SPECIALIST';
  return claims.find((claim) => claim.status === waitingOn);
}

/** True when the last thing that happened was an admin sending it back to the partner. */
export function wasReturnedByAdmin(claim: ExpenseClaim): boolean {
  const history = claim.history ?? [];
  return history[history.length - 1]?.action === 'ADMIN_RETURNED';
}
