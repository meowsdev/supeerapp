import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { ordersService } from '../orders.service';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';

/**
 * Taking or turning down an order the worker was offered. Several were
 * offered it at once, so Accept may lose the race — the backend decides, and
 * whatever it says is what the person is told.
 */
export function useOfferActions(orderId: string) {
  const queryClient = useQueryClient();

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.earnings.all });
  };

  const accept = useMutation({
    mutationFn: () => ordersService.accept(orderId),
    onSuccess: () => {
      toast.success('The order is yours. The work starts now.');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  const decline = useMutation({
    mutationFn: () => ordersService.declineOffer(orderId),
    onSuccess: () => {
      toast.info('You turned it down. It stays open for the others.');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  return { accept, decline, isBusy: accept.isPending || decline.isPending };
}
