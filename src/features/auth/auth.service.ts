import { api } from '@/lib/api';
import type { Role } from '@/types/role.types';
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

  /**
   * Move to another side of the same number. The server answers with the
   * person as they now are, and every screen of the side just left is
   * started again (`useSwitchAccount`).
   */
  async switchProfile(role: Role): Promise<AppUser> {
    const { data } = await api.post<AppUser>('/auth/switch-profile', { role });
    return data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout', {}).catch(() => undefined);
  },
};
