import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useDebounced } from '@/hooks/useDebounced';
import { profileService } from '../profile.service';

const HANDLE = /^[a-z0-9_]{3,20}$/;

export type UsernameState = 'empty' | 'invalid' | 'checking' | 'free' | 'taken';

/** Is this handle free? Asked a moment after they stop typing, never on every key. */
export function useUsernameCheck(username: string, current?: string | null): UsernameState {
  const handle = useDebounced(username.trim().toLowerCase(), 450);
  const unchanged = handle.length > 0 && handle === (current ?? '').toLowerCase();
  const valid = HANDLE.test(handle);

  const answer = useQuery({
    queryKey: queryKeys.profile.username(handle),
    queryFn: () => profileService.usernameAvailable(handle),
    enabled: valid && !unchanged,
    staleTime: 60_000,
    retry: false,
  });

  if (!username.trim()) return 'empty';
  if (unchanged) return 'free';
  if (!valid) return 'invalid';
  if (answer.isPending) return 'checking';
  return answer.data?.available ? 'free' : 'taken';
}
