/*
 * The backend answers with the plain object, never a `{ success, data }`
 * envelope: a service reads `response.data` and is done. Only a failure has a
 * shape of its own, below.
 */

/** What the UI shows when a request fails: one readable line, never a stack. */
export type ApiFailure = {
  status?: number;
  message: string;
  /** The backend's machine-readable reason, e.g. 'OTP_INVALID'. */
  code?: string;
  /** Wrong-code tries left, when the backend counts them. */
  attemptsLeft?: number;
};
