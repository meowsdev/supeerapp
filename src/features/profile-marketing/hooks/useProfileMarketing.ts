import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { toast } from '@/lib/toast';
import { marketingService } from '../marketing.service';
import type { PartnerShowcase } from '../marketing.types';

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

/** What this partner wrote on their own public page, for the editor to open. */
export function usePartnerShowcase(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.profile.myPage(),
    queryFn: () => marketingService.showcase(),
    enabled,
  });
}

/**
 * Save the page. The answer is what the server kept, so the editor lands on exactly what visitors will
 * see: a link it refused is gone from the form rather than sitting there looking saved.
 */
export function useSavePartnerShowcase() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (showcase: PartnerShowcase) => marketingService.saveShowcase(showcase),
    onSuccess: (saved) => {
      client.setQueryData(queryKeys.profile.myPage(), saved);
      toast.success('Your page is saved');
    },
    onError: () => toast.error('Could not save your page'),
  });
}
