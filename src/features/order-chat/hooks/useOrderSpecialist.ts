import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { orderSpecialistService } from '../specialist.service';

/**
 * The partner's own team, and who of them is on this order. Only a partner
 * asks: the backend answers nobody else, so the sheet is never opened for a
 * specialist.
 */
export function useOrderSpecialist(orderId: string, enabled: boolean) {
  const queryClient = useQueryClient();

  const list = useQuery({
    queryKey: queryKeys.orders.specialists(orderId),
    queryFn: () => orderSpecialistService.list(orderId),
    enabled,
  });

  const assign = useMutation({
    mutationFn: (specialistId: string | null) =>
      orderSpecialistService.set(orderId, specialistId),
    onSuccess: (_, specialistId) => {
      toast.success(specialistId ? 'The worker is on the order' : 'The worker was taken off');
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.specialists(orderId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  return { options: list.data ?? [], isLoading: list.isPending, assign };
}
