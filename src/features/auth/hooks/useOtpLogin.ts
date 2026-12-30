import { useMutation } from '@tanstack/react-query';
import { toApiFailure } from '@/lib/api-error';
import { useAuthStore } from '@/store/useAuthStore';
import { authService } from '../auth.service';
import type { RequestOtpInput, VerifyOtpInput } from '../auth.types';

/** The two steps of logging in, with the store updated on success. */
export function useOtpLogin() {
  const signIn = useAuthStore((state) => state.signIn);

  const requestOtp = useMutation({
    mutationFn: (input: RequestOtpInput) => authService.requestOtp(input),
  });

  const verifyOtp = useMutation({
    mutationFn: (input: VerifyOtpInput) => authService.verifyOtp(input),
    onSuccess: ({ user }) => signIn(user),
  });

  const failed = requestOtp.error ?? verifyOtp.error;

  return { requestOtp, verifyOtp, error: failed ? toApiFailure(failed).message : null };
}
