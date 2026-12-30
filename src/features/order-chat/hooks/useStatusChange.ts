import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/constants/query-keys';

/** The body of `PATCH /orders/:id/status-change`, the web's own shape. */
export type StatusChangeBody = {
  status?: 'CANCELLED';
  onHold?: boolean;
  reason: string;
  /** Hold / cancel by the worker: did the client pay cash, and how much. */
  clientPaid?: boolean;
  clientPaidAmount?: number;
  /** Hold of a running order: the day and window to follow the client up. */
  followUp?: { date: string; slot: string };
};

/**
 * Sends a status change. For everyone the app has — client, partner,
 * specialist — this is a *request*: the office approves it, and until then
 * the order runs as before. Only Resume takes effect at once.
 */
export function useStatusChange(orderId: string, onDone: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: StatusChangeBody) => {
      const { data } = await api.patch(`/orders/${orderId}/status-change`, body);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      onDone();
    },
  });
}
