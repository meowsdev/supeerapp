import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { expenseClaimService } from '../expense-claim.service';
import type { ExpenseItem } from '../expense-claim.types';

/** The office answers from a desk, not from this phone, so the list keeps asking while the chat is open. */
const ASK_AGAIN_MS = 30_000;

/**
 * One order's job costs and the two moves this app has: the partner passing
 * them to an admin or sending them back, and the specialist fixing what came
 * back. Approving is an admin's move and lives on the web.
 *
 * An approval changes the commission, and with it a partner's wallet and due,
 * so every order key and the earnings are refreshed with the list.
 */
export function useExpenseClaims(orderId: string, enabled = true) {
  const queryClient = useQueryClient();

  const { data: claims = [] } = useQuery({
    queryKey: queryKeys.orders.expenseClaims(orderId),
    queryFn: () => expenseClaimService.list(orderId),
    enabled,
    refetchInterval: ASK_AGAIN_MS,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.earnings.all });
  };

  const accept = useMutation({
    mutationFn: ({ claimId, items, note }: { claimId: string; items: ExpenseItem[]; note?: string }) =>
      expenseClaimService.partnerAccept(claimId, items, note),
    onSuccess: () => {
      toast.success('The costs were accepted and sent to an admin.');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  const sendBack = useMutation({
    mutationFn: ({ claimId, note }: { claimId: string; note?: string }) =>
      expenseClaimService.partnerReturn(claimId, note),
    onSuccess: () => {
      toast.info('The costs were sent back to the specialist.');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  const fixAndSend = useMutation({
    mutationFn: ({ claimId, items }: { claimId: string; items: ExpenseItem[] }) =>
      expenseClaimService.resubmit(claimId, items),
    onSuccess: () => {
      toast.success('The corrected costs went to the partner again.');
      refresh();
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  return {
    claims,
    accept,
    sendBack,
    fixAndSend,
    isBusy: accept.isPending || sendBack.isPending || fixAndSend.isPending,
  };
}
