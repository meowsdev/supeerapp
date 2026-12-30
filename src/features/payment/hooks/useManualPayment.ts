import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { paymentService } from '../payment.service';
import type { ManualPaymentProof, ManualPaymentPurpose, MyManualPayment } from '../payment.types';

/** The newest payment of this purpose on this order; its answer is the one that matters. */
export function latestProof(
  payments: MyManualPayment[] | undefined,
  purpose: ManualPaymentPurpose,
  orderId?: string
) {
  return (payments ?? []).find(
    (payment) => payment.purpose === purpose && (orderId ? payment.orderId === orderId : !payment.orderId)
  );
}

/** The company's bKash number. It changes almost never, so it is kept for the session. */
export function useBkashNumber() {
  return useQuery({
    queryKey: queryKeys.payment.bkashNumber,
    queryFn: paymentService.bkashNumber,
    staleTime: 10 * 60_000,
  });
}

/**
 * What I have sent and where it stands. It keeps asking while the screen is
 * open, because the answer comes from the office, not from this phone.
 */
export function useMyPayments(orderId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.payment.mine(orderId),
    queryFn: () => paymentService.myPayments(orderId),
    enabled,
    refetchInterval: 30_000,
  });
}

/** True while a proof of this payment is waiting for the office: nothing else is asked of the payer then. */
export function useIsProofPending(purpose: ManualPaymentPurpose, orderId?: string) {
  const { data } = useMyPayments(orderId);
  return latestProof(data, purpose, orderId)?.status === 'PENDING';
}

/** Send the proof of a bKash send money, then show it as "being checked". */
export function useSubmitProof(orderId: string | undefined, onDone?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (proof: ManualPaymentProof) => paymentService.submitProof(proof),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payment.mine(orderId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.payment.mine(undefined) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      onDone?.();
    },
  });
}
