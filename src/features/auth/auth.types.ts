import type { AppUser } from '@/types/user.types';

export type RequestOtpInput = {
  /** 11 digits starting with 0, as the phone field enforces. */
  phone: string;
};

export type VerifyOtpInput = RequestOtpInput & {
  code: string;
};

export type RequestOtpResult = {
  message: string;
  /** Seconds until the code may be asked for again. */
  retryAfterSeconds: number;
  /** How long the code itself works; a separate clock from the resend wait. */
  expiresInSeconds?: number;
};

/** Verifying starts the session; the backend answers with the person, nothing else. */
export type VerifyOtpResult = {
  user: AppUser;
};
