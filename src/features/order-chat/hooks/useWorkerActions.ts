import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { completionService, type CompleteOrderBody, type FinishRevisionBody } from '../completion.service';
import { deliveryService } from '../delivery.service';
import { extraChargeService } from '../extra-charge.service';
import { quoteService } from '../quote.service';
import { timingService } from '../timing.service';
import type { NewOrderQuote } from '../quote.types';
import type { TimeExtensionKind } from '../timing.types';

/**
 * Everything a Partner or a Specialist does to an order from the chat: the
 * price, arriving, more time, extra work, finishing, and a digital handover.
 * Each one is master-web's own endpoint, and each one refreshes the order so
 * the cards above the message box tell the truth straight away.
 */
export function useWorkerActions(orderId: string) {
  const queryClient = useQueryClient();

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.quotes(orderId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.timeExtensions(orderId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.extraCharges(orderId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.deliveries(orderId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.statusLog(orderId) });
  };

  /** Every action fails the same way: the server's own sentence, in a popup. */
  const failed = (error: unknown) => toast.error(toApiFailure(error).message);

  const sendQuote = useMutation({
    mutationFn: (body: NewOrderQuote) => quoteService.create(orderId, body),
    onSuccess: () => {
      toast.success('The price was sent');
      refresh();
    },
    onError: failed,
  });

  const markArrived = useMutation({
    mutationFn: () => timingService.markArrived(orderId),
    onSuccess: () => {
      toast.success('Arrival noted, the work clock has started');
      refresh();
    },
    onError: failed,
  });

  const askMoreTime = useMutation({
    mutationFn: (body: { kind: TimeExtensionKind; minutes: number; reason: string }) =>
      timingService.requestExtension(orderId, body),
    onSuccess: () => {
      toast.success('Asked for more time');
      refresh();
    },
    onError: failed,
  });

  const askExtraCharge = useMutation({
    mutationFn: (items: { label: string; amount: number }[]) =>
      extraChargeService.create(orderId, items),
    onSuccess: () => {
      toast.success('Sent to the client for approval');
      refresh();
    },
    onError: failed,
  });

  const complete = useMutation({
    mutationFn: (body: CompleteOrderBody) => completionService.complete(orderId, body),
    onSuccess: () => {
      toast.success('The work is marked finished');
      refresh();
    },
    onError: failed,
  });

  const finishRevision = useMutation({
    mutationFn: (body: FinishRevisionBody) => completionService.finishRevision(orderId, body),
    onSuccess: () => {
      toast.success('The revision is marked finished');
      refresh();
    },
    onError: failed,
  });

  const sendDelivery = useMutation({
    mutationFn: (body: { link: string; note?: string }) => deliveryService.add(orderId, body),
    onSuccess: () => {
      toast.success('The work was sent');
      refresh();
    },
    onError: failed,
  });

  return {
    sendQuote,
    markArrived,
    askMoreTime,
    askExtraCharge,
    complete,
    finishRevision,
    sendDelivery,
  };
}
