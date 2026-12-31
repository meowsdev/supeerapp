import { useCallback, useMemo, useState } from 'react';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Header, Screen, useRefresh } from '@/components/layout';
import {
  AppText,
  ChipRow,
  EmptyState,
  ROW_GAP,
  ROW_GUTTER,
  SearchField,
  Skeleton,
  placeInStack,
} from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useNotificationFeed } from '../hooks/useNotifications';
import {
  NOTIFICATION_FILTERS,
  notificationRoute,
  type AppNotification,
  type NotificationFilter,
} from '../notifications.types';
import { NotificationRow } from './NotificationRow';

const matchesFilter = (item: AppNotification, filter?: NotificationFilter) =>
  filter === 'Unread' ? !item.readAt : filter === 'Read' ? Boolean(item.readAt) : true;

/**
 * The bell's list: answers to order requests and the office's notices.
 *
 * It is reached from the bell on the Inbox's header (owner, 2026-12-31), so it
 * is a pushed screen with a back arrow, not a tab with the app's three-part
 * band. Its band does not roll away: the one that does belongs to a tab.
 */
export function NotificationsScreen() {
  const t = useT();
  const signedIn = useIsSignedIn();
  const [filter, setFilter] = useState<NotificationFilter | undefined>();
  const [search, setSearch] = useState('');
  const feed = useNotificationFeed();
  const { items, markRead, markAllRead, reload } = feed;
  const refreshControl = useRefresh(reload);

  const chips = useMemo(
    () =>
      NOTIFICATION_FILTERS.map((value) => ({
        id: value,
        label: `${t(value)} (${items.filter((item) => matchesFilter(item, value)).length})`,
      })),
    [items, t]
  );

  const shown = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return items.filter(
      (item) =>
        matchesFilter(item, filter) &&
        (!needle ||
          `${item.title} ${item.body ?? ''} ${item.order?.referenceCode ?? ''}`
            .toLowerCase()
            .includes(needle))
    );
  }, [filter, items, search]);

  /*
   * A row goes where it is about: one with an order opens that order, and one
   * with nowhere to go is still marked read. The order screen says for itself
   * when the order is no longer this person's, so nothing is checked twice.
   */
  const open = useCallback(
    (item: AppNotification) => {
      if (!item.readAt) markRead.mutate(item.id);
      const route = notificationRoute(item);
      if (route) router.push(route as never);
    },
    [markRead]
  );

  if (!signedIn) {
    return (
      <Screen padded={false} edges={['top']}>
        <Header title="Notifications" showBack />
        <EmptyState
          title="Log in to see your notifications"
          hint="Answers to your orders arrive here."
          actionLabel="Log in"
          onAction={() => router.push('/(auth)/login')}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['top']}>
      <Header title="Notifications" showBack />

      <View className="px-4 pb-2">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search notifications..."
        />
      </View>

      {/*
        "Mark all read" sits at the end of the filter row, not in the title bar (owner, 2026-12-31):
        it acts on the list, so it belongs with the things that choose what the list shows.
      */}
      <ChipRow
        items={chips}
        activeId={filter}
        onSelect={(id) => setFilter(id as NotificationFilter | undefined)}
        loading={feed.isLoading}
        trailing={
          feed.unreadCount > 0 ? (
            <Pressable
              onPress={() => markAllRead.mutate()}
              disabled={markAllRead.isPending}
              hitSlop={8}
            >
              <AppText variant="label" className="text-primary">
                {t('Mark all read')}
              </AppText>
            </Pressable>
          ) : null
        }
      />

      {feed.isLoading ? (
        <View style={{ paddingHorizontal: ROW_GUTTER, gap: ROW_GAP }}>
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-[104px] w-full rounded-[4px]" />
          ))}
        </View>
      ) : feed.isError ? (
        <EmptyState
          title="Could not load your notifications"
          actionLabel="Try again"
          onAction={reload}
        />
      ) : (
        /* The stack every list in this app wears: 10px of canvas each side, rows 2px apart,
           only the two ends of the block rounded (`stacked-rows`). */
        <FlashList
          data={shown}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <NotificationRow item={item} onPress={open} place={placeInStack(index, shown.length)} />
          )}
          refreshControl={refreshControl}
          contentContainerStyle={{ paddingHorizontal: ROW_GUTTER, paddingBottom: 16 }}
          ItemSeparatorComponent={() => <View style={{ height: ROW_GAP }} />}
          onEndReached={feed.loadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            feed.hasMore ? (
              <View className="py-4">
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState title={items.length === 0 ? 'No notification yet.' : 'Nothing matched.'} />
          }
        />
      )}
    </Screen>
  );
}
