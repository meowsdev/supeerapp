import { useCallback, useMemo, useState } from 'react';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { View } from 'react-native';
import {
  BrandHeader,
  CollapsingChrome,
  Screen,
  TAB_BAR_SPACE,
  useChromeScroll,
  useRefresh,
} from '@/components/layout';
import { ChipRow, EmptyState, Fab, SegmentedTabs, Skeleton, type SegmentItem } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useT } from '@/lib/i18n';
import { can } from '@/lib/permissions';
import { useAuthStore } from '@/store/useAuthStore';
import { userRole } from '@/types/user.types';
import { useMyOrders } from '../hooks/useMyOrders';
import { useOrderHistory } from '../hooks/useOrderHistory';
import { ORDER_GROUPS, ORDER_GROUP_LABEL, type OrderGroup } from '../orders.types';
import { OrderHistoryList } from './OrderHistoryList';
import { OrderRow } from './OrderRow';

/** Which list the tab shows: the orders on the go, or the ones that are over. */
type OrdersView = 'LIVE' | 'HISTORY';

const VIEWS: readonly SegmentItem<OrdersView>[] = [
  { id: 'LIVE', label: 'Orders' },
  { id: 'HISTORY', label: 'History' },
];

/**
 * The order list. One screen for Client, Partner and Specialist alike.
 *
 * The header, the two views and the status chips roll away while a long list
 * is read (`CollapsingChrome`), and come back on the way up.
 */
export function OrdersScreen() {
  const t = useT();
  const [view, setView] = useState<OrdersView>('LIVE');
  const [group, setGroup] = useState<OrderGroup | undefined>();
  const [search, setSearch] = useState('');
  const signedIn = useIsSignedIn();
  // A worker books for a client of their own here, where a client has the
  // catalog's + instead. One list, one button, decided by the permission.
  const canBook = can(userRole(useAuthStore((state) => state.user)), 'order.bookForClient');
  const { data, isLoading, isError, refetch } = useMyOrders(undefined, signedIn);
  const reload = useCallback(() => refetch(), [refetch]);
  const refreshControl = useRefresh(reload);
  const chromeScroll = useChromeScroll();

  const orders = useMemo(() => data ?? [], [data]);

  // The chips carry their own count, so the number is the same list the row is.
  const chips = useMemo(
    () =>
      ORDER_GROUPS.map((value) => ({
        id: value,
        label: `${t(ORDER_GROUP_LABEL[value])} (${orders.filter((order) => order.group === value).length})`,
      })),
    [orders, t]
  );

  const shown = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return orders.filter(
      (order) =>
        (!group || order.group === group) &&
        (!needle ||
          order.code.toLowerCase().includes(needle) ||
          order.title.toLowerCase().includes(needle) ||
          order.counterpartName.toLowerCase().includes(needle))
    );
  }, [group, orders, search]);

  // The orders that are over, cut into months. The same search box filters both lists.
  const history = useOrderHistory(orders, search);

  // Browsing needs no account; a list of *your* orders does.
  if (!signedIn) {
    return (
      <Screen padded={false} edges={['top']}>
        <BrandHeader search={search} onSearch={setSearch} placeholder="Search orders..." />
        <EmptyState
          title="Log in to see your orders"
          hint="Your orders and their chats live in your account."
          actionLabel="Log in"
          onAction={() => router.push('/(auth)/login')}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['top']}>
      <CollapsingChrome>
        <BrandHeader search={search} onSearch={setSearch} placeholder="Search orders..." />

        <View className="pb-1 pt-2">
          <SegmentedTabs items={VIEWS} active={view} onSelect={setView} />
        </View>

        {view === 'LIVE' ? (
          <ChipRow
            items={chips}
            activeId={group}
            onSelect={(id) => setGroup(id as OrderGroup | undefined)}
            loading={isLoading}
          />
        ) : null}
      </CollapsingChrome>

      {isLoading ? (
        <View className="mx-2 mt-3 gap-2">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-20 w-full rounded-2xl" />
          ))}
        </View>
      ) : isError ? (
        <EmptyState title="Could not load your orders" actionLabel="Try again" onAction={reload} />
      ) : view === 'HISTORY' ? (
        <OrderHistoryList rows={history} refreshControl={refreshControl} scroll={chromeScroll} />
      ) : (
        // One white card holding every row, with the canvas showing down both
        // sides and a hairline of canvas between the rows (owner's screen).
        <View className="mx-2 mt-3 flex-1 overflow-hidden rounded-2xl bg-white">
          <FlashList
            data={shown}
            keyExtractor={(order) => order.id}
            renderItem={({ item }) => <OrderRow order={item} />}
            refreshControl={refreshControl}
            {...chromeScroll}
            contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
            ItemSeparatorComponent={() => <View className="h-px bg-field" />}
            ListEmptyComponent={<EmptyState title="Nothing here yet" />}
          />
        </View>
      )}

      {canBook ? (
        <Fab bottom={TAB_BAR_SPACE} onPress={() => router.push('/order/for-client')} />
      ) : null}
    </Screen>
  );
}
