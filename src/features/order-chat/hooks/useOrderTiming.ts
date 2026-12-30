import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { timingService } from '../timing.service';

/**
 * The asks for more time on one order, and the client's answer to them. The
 * order's own clock rides on the order itself, so answering refreshes both.
 */
export function useOrderTiming(orderId: string, enabled = true) {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.orders.timeExtensions(orderId);

  const extensions = useQuery({
    queryKey,
    queryFn: () => timingService.extensions(orderId),
    enabled,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey });
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
  };

  const respond = useMutation({
    mutationFn: ({ id, accept }: { id: string; accept: boolean }) =>
      timingService.respondExtension(id, accept),
    onSuccess: (_, { accept }) => {
      toast.success(accept ? 'The deadline was moved' : 'The request was declined');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  const disputeArrival = useMutation({
    mutationFn: () => timingService.disputeArrival(orderId),
    onSuccess: () => {
      toast.info('Reported. An admin will look into it.');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  return { extensions: extensions.data ?? [], respond, disputeArrival };
}
