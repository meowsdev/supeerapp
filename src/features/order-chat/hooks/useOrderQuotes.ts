import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { payAtGateway } from '@/features/payment/gateway-flow';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { quoteService } from '../quote.service';

/**
 * The prices sent for a custom order, and the client's answer. While the
 * order waits for a price the list is asked again every 10 seconds, so a
 * price the partner sends from the site shows up without a pull-to-refresh —
 * master-web's own rule.
 */
export function useOrderQuotes(orderId: string, isPricePending: boolean, enabled = true) {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.orders.quotes(orderId);

  const quotes = useQuery({
    queryKey,
    queryFn: () => quoteService.list(orderId),
    enabled,
    refetchInterval: isPricePending ? 10_000 : false,
  });

  // The order's price and status change with the answer: the card, the list
  // and what is owed all follow.
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey });
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
  };

  const accept = useMutation({
    mutationFn: quoteService.accept,
    onSuccess: () => {
      toast.success('The price was accepted; the work will start');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  /*
   * A digital price is accepted by paying it (owner, 2026-12-29): the gateway
   * opens over the app and the backend accepts the price when the money is
   * in. Walking away from the payment leaves the order exactly as it was.
   */
  const acceptAndPay = useMutation({
    mutationFn: (quoteId: string) =>
      payAtGateway(() => quoteService.startQuotePayment(quoteId)),
    onSuccess: (status) => {
      if (status.status === 'PAID') toast.success('Paid; the work will start');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  const reject = useMutation({
    mutationFn: quoteService.reject,
    onSuccess: () => {
      toast.info('The price was rejected and the order cancelled. There is no charge.');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  return {
    quotes: quotes.data ?? [],
    accept,
    acceptAndPay,
    reject,
    isAnswering: accept.isPending || acceptAndPay.isPending || reject.isPending,
  };
}
