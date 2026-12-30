import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { ordersService } from '@/features/orders/orders.service';

/**
 * Every move this order's status made. It is asked for again every half
 * minute, as on the web, so a change staff make shows up on its own.
 */
export function useStatusLog(orderId: string, enabled = true) {
  const log = useQuery({
    queryKey: queryKeys.orders.statusLog(orderId),
    queryFn: () => ordersService.statusLog(orderId),
    enabled,
    refetchInterval: 30_000,
  });

  return log.data ?? [];
}
