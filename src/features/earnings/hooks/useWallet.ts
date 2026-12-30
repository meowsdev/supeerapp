import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useAuthStore } from '@/store/useAuthStore';
import { earningsService } from '../earnings.service';

/**
 * The worker's own wallet. A due blocks taking a new order, so this is asked
 * wherever an order can be accepted; `isLoaded` keeps "not known yet" from
 * being read as "nothing owed".
 */
export function useWallet() {
  const role = useAuthStore((state) => state.activeRole);
  const works = role === 'PARTNER' || role === 'SPECIALIST';

  const { data } = useQuery({
    queryKey: queryKeys.earnings.wallet,
    queryFn: earningsService.wallet,
    enabled: works,
    staleTime: 30_000,
  });

  return {
    dueAmount: data?.dueAmount ?? 0,
    walletBalance: data?.walletBalance ?? 0,
    isCompanyEmployee: data?.isCompanyEmployee ?? false,
    isLoaded: data !== undefined,
  };
}
