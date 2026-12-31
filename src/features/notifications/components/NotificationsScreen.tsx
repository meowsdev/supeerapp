import { useCallback, useMemo, useState } from 'react';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, View } from 'react-native';
import {
  BrandHeader,
  CollapsingChrome,
  Screen,
  TAB_BAR_SPACE,
  useChromeScroll,
  useRefresh,
} from '@/components/layout';
import { AppText, ChipRow, EmptyState, Skeleton } from '@/components/ui';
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
 * The bell's list: answers to order requests and the office's notices. The
 * search and the chips roll away while it is read (`CollapsingChrome`).
 */
export function NotificationsScreen() {
  const t = useT();
  const signedIn = useIsSignedIn();
  const [filter, setFilter] = useState<NotificationFilter | undefined>();
  const [search, setSearch] = useState('');
  const feed = useNotificationFeed();
  const { items, markRead, markAllRead, reload } = feed;
  const refreshControl = useRefresh(reload);
  const chromeScroll = useChromeScroll();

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
        <BrandHeader search={search} onSearch={setSearch} placeholder="Search notifications..." />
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
      <CollapsingChrome>
        <BrandHeader search={search} onSearch={setSearch} placeholder="Search notifications..." />

        <ChipRow
          items={chips}
          activeId={filter}
          onSelect={(id) => setFilter(id as NotificationFilter | undefined)}
          loading={feed.isLoading}
        />
      </CollapsingChrome>

      <View className="flex-row items-center justify-between px-4 pb-1.5">
        <AppText variant="label">{t('Notifications')}</AppText>
        {feed.unreadCount > 0 ? (
          <Pressable onPress={() => markAllRead.mutate()} disabled={markAllRead.isPending} hitSlop={8}>
            <AppText variant="label" className="text-primary">
              {t('Mark all read')}
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {feed.isLoading ? (
        <View className="mx-2 gap-2">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-20 w-full rounded-2xl" />
          ))}
        </View>
      ) : feed.isError ? (
        <EmptyState
          title="Could not load your notifications"
          actionLabel="Try again"
          onAction={reload}
        />
      ) : (
        // One white card holding every row, the same shape as the order list.
        <View className="mx-2 flex-1 overflow-hidden rounded-2xl bg-white">
          <FlashList
            data={shown}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <NotificationRow item={item} onPress={open} />}
            refreshControl={refreshControl}
            {...chromeScroll}
            contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
            ItemSeparatorComponent={() => <View className="h-px bg-field" />}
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
        </View>
      )}
    </Screen>
  );
}
