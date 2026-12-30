import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { publicProfileService } from '../public-profile.service';

/** One person of a chat, read only when their profile is actually opened. */
export function usePublicProfile(userId: string | null) {
  return useQuery({
    queryKey: queryKeys.publicProfile.one(userId ?? ''),
    queryFn: () => publicProfileService.get(userId!),
    enabled: Boolean(userId),
    staleTime: 5 * 60_000,
  });
}
