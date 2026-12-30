import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useAuthStore } from '@/store/useAuthStore';
import { profileService } from '../profile.service';

/**
 * What this person has done here — completed orders, their rating, the money
 * that went through, and the reviews they were given. Only asked for when
 * someone is signed in; a guest has no profile to show it on.
 */
export function useMyActivity() {
  const signedIn = useAuthStore((state) => state.status === 'signedIn');

  return useQuery({
    queryKey: queryKeys.profile.activity,
    queryFn: () => profileService.myActivity(),
    enabled: signedIn,
    staleTime: 60_000,
  });
}
