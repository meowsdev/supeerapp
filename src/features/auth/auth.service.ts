import { api } from '@/lib/api';
import type { AppUser } from '@/types/user.types';
import { toInternational } from './phone';
import type {
  RequestOtpInput,
  RequestOtpResult,
  VerifyOtpInput,
  VerifyOtpResult,
} from './auth.types';

/**
 * Every auth call the app makes. No component talks to axios directly.
 *
 * The backend answers plain objects (no envelope) and starts the session with
 * its own httpOnly cookies, which this phone's network stack keeps and sends
 * back on its own; nothing here stores a token.
 */
export const authService = {
  async requestOtp(input: RequestOtpInput): Promise<RequestOtpResult> {
    const { data } = await api.post<RequestOtpResult>('/auth/request-otp', {
      phoneNumber: toInternational(input.phone),
    });
    return data;
  },

  async verifyOtp(input: VerifyOtpInput): Promise<VerifyOtpResult> {
    const { data } = await api.post<VerifyOtpResult>('/auth/verify-otp', {
      phoneNumber: toInternational(input.phone),
      code: input.code,
    });
    return data;
  },

  async me(): Promise<AppUser> {
    const { data } = await api.get<AppUser>('/auth/me');
    return data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout', {}).catch(() => undefined);
  },
};
