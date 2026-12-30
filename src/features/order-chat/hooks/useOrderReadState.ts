import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { orderChatService } from '../order-chat.service';

/**
 * Who is in this order's chat and how far each has read it (owner,
 * 2026-12-10). One light read for the whole screen, kept fresh while it is
 * open, so every message of mine can show its ticks without a request of its
 * own.
 */
export function useOrderReadState(orderId: string, enabled = true) {
  const state = useQuery({
    queryKey: queryKeys.chat.readState(orderId),
    queryFn: () => orderChatService.readState(orderId),
    enabled,
    refetchInterval: 20_000,
    staleTime: 5_000,
  });

  return state.data ?? [];
}
