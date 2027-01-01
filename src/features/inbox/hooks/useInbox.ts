import { useMutation, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useAuthStore } from '@/store/useAuthStore';
import { inboxService } from '../inbox.service';
import { otherSide, type InboxThread } from '../inbox.types';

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
