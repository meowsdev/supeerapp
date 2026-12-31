import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { completionService } from '../completion.service';

/**
 * "Accept — already paid": closing a completed order that owes nothing, master-web's own button.
 *
 * An order paid in full in advance still waits for the client to accept it, and a bKash send money is at
 * least ৳1 — so there is no payment to make and no form to open. Without this the client was left with a
 * dead button and no way to finish the order (the web has had it all along).
 */
export function useAcceptNothingDue(orderId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => completionService.acceptWithNothingDue(orderId),
    onSuccess: () => {
      toast.success('The order is complete.');
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });
}
