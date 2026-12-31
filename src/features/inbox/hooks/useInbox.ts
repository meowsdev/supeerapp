import { useMutation, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useAuthStore } from '@/store/useAuthStore';
import { inboxService, type PartnerFilters } from '../inbox.service';
import { otherSide, type InboxThread } from '../inbox.types';

/** The partner directory, narrowed by whatever is picked. A signed-out person reads it too. */
export function usePartnerDirectory(filters: PartnerFilters) {
  return useQuery({
    queryKey: queryKeys.inbox.partners(filters),
    queryFn: () => inboxService.partners(filters),
    staleTime: 60_000,
  });
}

/** The sub-services of the picked category: the "All Services" list. */
export function useCategoryServices(categoryId?: string) {
  return useQuery({
    queryKey: queryKeys.inbox.services(categoryId ?? ''),
    queryFn: () => inboxService.servicesOf(categoryId!),
    enabled: Boolean(categoryId),
    staleTime: 5 * 60_000,
  });
}

/** My own threads. Signed out there are none to ask for, so nothing is fetched. */
export function useInboxThreads() {
  const signedIn = useIsSignedIn();
  const viewerId = useAuthStore((state) => state.user?.id);

  const query = useQuery({
    queryKey: queryKeys.inbox.threads,
    queryFn: inboxService.threads,
    enabled: signedIn,
  });

  const threads = query.data ?? [];
  return {
    ...query,
    threads,
    /** Who each thread is with, worked out once for the rows and the unread count. */
    withWhom: (thread: InboxThread) => otherSide(thread, viewerId),
    unread: threads.reduce((total, thread) => total + (thread.unreadCount ?? 0), 0),
  };
}

/** Opening the thread with one partner: it exists from this moment, before a word is said. */
export function useOpenThread() {
  return useMutation({
    mutationFn: ({ partnerId, serviceId }: { partnerId: string; serviceId?: string }) =>
      inboxService.open(partnerId, serviceId),
  });
}
