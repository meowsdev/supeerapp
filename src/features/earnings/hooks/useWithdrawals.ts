import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from '@/lib/toast';
import { earningsService } from '../earnings.service';
import type { NewWithdrawal } from '../earnings.types';

/**
 * The worker's withdrawal requests and the two things they can do with them.
 * Asking sets the money aside at once, so both the list and the balance are
 * read again after either one.
 */
export function useWithdrawals() {
  const role = useAuthStore((state) => state.activeRole);
  const queryClient = useQueryClient();

  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.earnings.all });

  const list = useQuery({
    queryKey: queryKeys.earnings.withdrawals,
    queryFn: earningsService.withdrawals,
    enabled: role === 'PARTNER',
    staleTime: 30_000,
  });

  const request = useMutation({
    mutationFn: (input: NewWithdrawal) => earningsService.requestWithdrawal(input),
    onSuccess: () => {
      toast.success('The request has gone to the office');
      void refresh();
    },
    onError: () => toast.error('The request did not go through'),
  });

  const cancel = useMutation({
    mutationFn: (id: string) => earningsService.cancelWithdrawal(id),
    onSuccess: () => {
      toast.success('The request was taken back');
      void refresh();
    },
    onError: () => toast.error('It could not be taken back'),
  });

  return { list, request, cancel };
}
