import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { scheduleChangeService } from '../schedule-change.service';

/** The hours a visit may be moved to. The server owns the list, not the app. */
export function useScheduleHours(enabled = true) {
  return useQuery({
    queryKey: queryKeys.orders.scheduleHours,
    queryFn: scheduleChangeService.options,
    enabled,
    staleTime: 60 * 60_000,
  });
}

/** Every move asked for on one order, and this person's answer to them. */
export function useScheduleChange(orderId: string, enabled = true) {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.orders.scheduleChanges(orderId);

  const changes = useQuery({
    queryKey,
    queryFn: () => scheduleChangeService.list(orderId),
    enabled,
  });

  // An approved change moves the order's own day and clock.
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey });
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
  };

  const request = useMutation({
    mutationFn: (body: { scheduledDate: string; timeSlot?: string; reason?: string }) =>
      scheduleChangeService.request(orderId, body),
    onSuccess: () => {
      toast.success('Asked for the new time');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  const respond = useMutation({
    mutationFn: ({ id, approve }: { id: string; approve: boolean }) =>
      scheduleChangeService.respond(id, approve),
    onSuccess: (_, { approve }) => {
      toast.success(approve ? 'The new time was approved' : 'The new time was declined');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  return { changes: changes.data ?? [], request, respond };
}
