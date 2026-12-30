import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { extraChargeService } from '../extra-charge.service';

/** The extra work found on this order, and the client's answer to each. */
export function useExtraCharges(orderId: string, enabled = true) {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.orders.extraCharges(orderId);

  const requests = useQuery({
    queryKey,
    queryFn: () => extraChargeService.list(orderId),
    enabled,
  });

  // An answer changes the bill, so what is owed changes with it.
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey });
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
  };

  const approve = useMutation({
    mutationFn: extraChargeService.approve,
    onSuccess: () => {
      toast.success('Added to the bill');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  const reject = useMutation({
    mutationFn: extraChargeService.reject,
    onSuccess: () => {
      toast.info('The extra cost was rejected');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  return {
    requests: requests.data ?? [],
    approve,
    reject,
    isAnswering: approve.isPending || reject.isPending,
  };
}
