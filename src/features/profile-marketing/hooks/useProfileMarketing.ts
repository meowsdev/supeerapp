import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toast } from '@/lib/toast';
import { marketingService } from '../marketing.service';

/** The last month is what the card shows; nothing yet asks for another window. */
export const MARKETING_WINDOW_DAYS = 30;

/**
 * The partner's share link and its numbers in one query -- the backend sends the link with the stats, so
 * asking twice would only mean two round trips for one card.
 */
export function useProfileMarketing(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.profile.marketing(MARKETING_WINDOW_DAYS),
    queryFn: () => marketingService.stats(MARKETING_WINDOW_DAYS),
    enabled,
  });
}

/**
 * The find-me switch. The card is put straight into its new state so the switch answers the finger at once,
 * and a refusal puts it back -- a toggle that waits for the server feels broken even when it is working.
 */
export function useDiscoverable() {
  const client = useQueryClient();
  const key = queryKeys.profile.marketing(MARKETING_WINDOW_DAYS);

  return useMutation({
    mutationFn: (isDiscoverable: boolean) => marketingService.setDiscoverable(isDiscoverable),
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
    onError: () => {
      toast.error('Could not change this, try again');
      void client.invalidateQueries({ queryKey: key });
    },
  });
}
