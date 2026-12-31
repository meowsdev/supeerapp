import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { followUpService } from '../follow-up.service';

/**
 * Changing when the client will be followed up on a held job. Every order key starts with `['orders']`, so one
 * line refreshes the order, its card and the lists that count today's follow-ups.
 */
export function useFollowUp(orderId: string, onDone?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ date, slot }: { date: string; slot: string }) =>
      followUpService.set(orderId, date, slot),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      toast.success('The follow-up time was changed.');
      onDone?.();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });
}
