import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { revisionService } from '../revision.service';

/** Sending one finished order back to be put right. */
export function useOrderRevision(orderId: string, onSent?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (issue: string) => revisionService.request(orderId, issue),
    onSuccess: () => {
      toast.success('Sent back for revision');
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      onSent?.();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });
}
