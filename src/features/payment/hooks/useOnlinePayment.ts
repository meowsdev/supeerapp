import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as WebBrowser from 'expo-web-browser';
import { queryKeys } from '@/constants/query-keys';
import { paymentService } from '../payment.service';
import type { OnlinePaymentStatus } from '../payment.types';

/** How long to keep asking the backend after the payment page closes, and how often. */
const POLL_TRIES = 10;
const POLL_EVERY_MS = 1500;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Is the gateway set up at all? Off until the office's two credentials are in place. */
export function useIsGatewayOn() {
  return useQuery({
    queryKey: queryKeys.payment.gatewayOn,
    queryFn: paymentService.isGatewayOn,
    staleTime: 10 * 60_000,
    retry: false,
  });
}

/**
 * One online payment, as a phone has to do it.
 *
 * On the web the browser itself is sent to the gateway and comes back on the
 * site's own address. A phone cannot be sent anywhere: the payment page opens
 * in a browser on top of the app, and the gateway's answer reaches the
 * **backend**, never this screen. So when the page closes the app asks the
 * backend how that attempt ended (`/payment-gateway/payments/:tranId`) — which
 * is the only answer that counts anyway (docs/online-payment.md: a browser
 * coming back is never enough on its own).
 *
 * Closing the page early is not a failure: the attempt simply stays INITIATED,
 * and the office can see it and call the client, exactly as on the web.
 */
export function useOnlinePayment(orderId: string | undefined, onPaid?: () => void) {
  const queryClient = useQueryClient();
  const [outcome, setOutcome] = useState<OnlinePaymentStatus | null>(null);

  const pay = useMutation({
    mutationFn: async (amount: number): Promise<OnlinePaymentStatus | null> => {
      if (!orderId) return null;
      setOutcome(null);

      const { tranId, gatewayUrl } = await paymentService.startOnline(orderId, amount);
      await WebBrowser.openBrowserAsync(gatewayUrl);

      // The page is closed; the gateway has told the backend by now, or is about to.
      for (let tries = 0; tries < POLL_TRIES; tries += 1) {
        const status = await paymentService.onlineStatus(tranId);
        if (status.status !== 'INITIATED') return status;
        await wait(POLL_EVERY_MS);
      }
      return paymentService.onlineStatus(tranId);
    },
    onSuccess: (status) => {
      setOutcome(status);
      if (status?.status !== 'PAID') return;
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      onPaid?.();
    },
  });

  return { pay, outcome, clearOutcome: () => setOutcome(null) };
}
