import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { paymentService } from '../payment.service';
import { payAtGateway } from '../gateway-flow';
import type { OnlinePaymentStatus } from '../payment.types';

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
 * Paying one order's due online: the gateway page opens over the app and the
 * backend is asked how it ended (`gateway-flow.ts`).
 */
export function useOnlinePayment(orderId: string | undefined, onPaid?: () => void) {
  const queryClient = useQueryClient();
  const [outcome, setOutcome] = useState<OnlinePaymentStatus | null>(null);

  const pay = useMutation({
    mutationFn: async (amount: number): Promise<OnlinePaymentStatus | null> => {
      if (!orderId) return null;
      setOutcome(null);
      return payAtGateway(() => paymentService.startOnline(orderId, amount));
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
