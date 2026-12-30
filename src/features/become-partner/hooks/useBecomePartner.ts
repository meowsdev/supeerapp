import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { becomePartnerService } from '../become-partner.service';

/** Where this person's partner application stands, and the way to start one. */
export function useBecomePartner() {
  const queryClient = useQueryClient();

  const mine = useQuery({
    queryKey: queryKeys.becomePartner.mine,
    queryFn: becomePartnerService.mine,
  });

  const start = useMutation({
    mutationFn: becomePartnerService.start,
    onSuccess: () => {
      toast.success('Your partner application has started');
      void queryClient.invalidateQueries({ queryKey: queryKeys.becomePartner.mine });
      void queryClient.invalidateQueries({ queryKey: queryKeys.session });
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  return { mine: mine.data ?? null, isLoading: mine.isLoading, start };
}
