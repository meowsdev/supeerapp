import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { onSessionEnded } from '@/lib/session-events';
import { useAuthStore } from '@/store/useAuthStore';
import { authService } from '../auth.service';

/**
 * Asks the server who this phone's session belongs to, once at startup, and
 * settles the auth store on signedIn or signedOut. Mounted by the root layout.
 *
 * There is no token to look at first: the session lives in the cookies the
 * backend set, so the question is simply whether `/auth/me` answers.
 */
export function useSession() {
  const status = useAuthStore((state) => state.status);
  const bootstrap = useAuthStore((state) => state.bootstrap);
  const signIn = useAuthStore((state) => state.signIn);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    void bootstrap();
    // The session is already gone when this fires, so nothing is sent.
    return onSessionEnded(clearSession);
  }, [bootstrap, clearSession]);

  const { data, isError, isSuccess } = useQuery({
    queryKey: queryKeys.session,
    queryFn: authService.me,
    enabled: status === 'loading',
    retry: false,
  });

  useEffect(() => {
    if (status !== 'loading') return;
    if (isSuccess && data) signIn(data);
    else if (isError) clearSession();
  }, [data, isError, isSuccess, signIn, clearSession, status]);

  return { status };
}
