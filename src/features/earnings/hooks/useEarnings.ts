import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useAuthStore } from '@/store/useAuthStore';
import { earningsService } from '../earnings.service';

/**
 * Everything the Wallet tab shows: the balance card, the totals, the last six
 * months and the newest finished jobs — one request, the web's own endpoint.
 */
export function useEarnings() {
  const role = useAuthStore((state) => state.activeRole);

  return useQuery({
    queryKey: queryKeys.earnings.summary,
    queryFn: earningsService.earnings,
    enabled: role === 'PARTNER',
    staleTime: 30_000,
  });
}
