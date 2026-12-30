import { useCallback } from 'react';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { notificationsService } from '../notifications.service';
import type { AppNotification, NotificationsPage } from '../notifications.types';

/** Both the count and the list after anything was read or arrived. */
export function useRefreshNotifications(): () => void {
  const queryClient = useQueryClient();
  return useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
  }, [queryClient]);
}

/**
 * The bell's count, for the tab bar and the header bell. It needs no clock of
 * its own: `useNotificationAlerts` refreshes it the moment one arrives, and a
 * reconnect picks up whatever came while the connection was down.
 */
export function useNotificationUnread(): number {
  const signedIn = useIsSignedIn();
  const { data } = useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: notificationsService.unreadCount,
    enabled: signedIn,
    staleTime: 30_000,
  });
  return data ?? 0;
}

/** The list behind the bell: newest first, a page at a time, with the two read buttons. */
export function useNotificationFeed() {
  const signedIn = useIsSignedIn();
  const refresh = useRefreshNotifications();

  const feed = useInfiniteQuery({
    queryKey: queryKeys.notifications.list,
    queryFn: ({ pageParam }: { pageParam?: string }) => notificationsService.list(pageParam),
    initialPageParam: undefined as string | undefined,
    // The next page starts just before the oldest one already shown.
    getNextPageParam: (page: NotificationsPage) =>
      page.hasMore ? page.items[page.items.length - 1]?.createdAt : undefined,
    enabled: signedIn,
    staleTime: 10_000,
  });

  const markRead = useMutation({
    mutationFn: notificationsService.markRead,
    onSuccess: refresh,
  });
  const markAllRead = useMutation({
    mutationFn: notificationsService.markAllRead,
    onSuccess: refresh,
  });

  const items: AppNotification[] = feed.data?.pages.flatMap((page) => page.items) ?? [];

  return {
    items,
    unreadCount: feed.data?.pages[0]?.unreadCount ?? 0,
    isLoading: feed.isLoading,
    isError: feed.isError,
    hasMore: feed.hasNextPage,
    loadMore: () => {
      if (feed.hasNextPage && !feed.isFetchingNextPage) void feed.fetchNextPage();
    },
    reload: () => feed.refetch(),
    markRead,
    markAllRead,
  };
}

/**
 * Opening an order reads every notification about it, so the bell never keeps
 * counting news the person has already seen. Stable, so the chat's effect runs
 * when the order changes and not on every render.
 */
export function useReadOrderNotifications(): (orderId: string) => void {
  const refresh = useRefreshNotifications();
  return useCallback(
    (orderId: string) => {
      notificationsService
        .markOrderRead(orderId)
        .then(refresh)
        // Nothing to read, or no account: a count is not worth an error.
        .catch(() => undefined);
    },
    [refresh]
  );
}
