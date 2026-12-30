import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import type { ApiOrder } from '@/features/orders/orders.types';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { deliveryService } from '../delivery.service';

/** A digital order's handed-over work, and the client's "I have it". */
export function useOrderDelivery(order: ApiOrder) {
  const queryClient = useQueryClient();
  const isDigital = order.serviceKind === 'DIGITAL';
  const queryKey = queryKeys.orders.deliveries(order.id);

  const list = useQuery({
    queryKey,
    queryFn: () => deliveryService.list(order.id),
    enabled: isDigital,
  });

  const accept = useMutation({
    mutationFn: () => deliveryService.accept(order.id),
    onSuccess: () => {
      toast.success('Thank you — the order is complete');
      void queryClient.invalidateQueries({ queryKey });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  return { isDigital, delivery: list.data, accept };
}
