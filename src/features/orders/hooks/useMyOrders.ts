import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useAuthStore } from '@/store/useAuthStore';
import { ordersService } from '../orders.service';
import type { OrderStatus } from '../orders.types';

/** The order list for whatever role is active. A guest has none, so it is off. */
export function useMyOrders(status?: OrderStatus, enabled = true) {
  // Which name a row shows depends on who is looking, so the role is part of the key.
  const role = useAuthStore((state) => state.activeRole);

  return useQuery({
    queryKey: [...queryKeys.orders.list(status), role],
    queryFn: () => ordersService.list(role, status),
    enabled,
  });
}
