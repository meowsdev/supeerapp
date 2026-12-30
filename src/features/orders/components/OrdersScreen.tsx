import { useCallback, useMemo, useState } from 'react';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { View } from 'react-native';
import { BrandHeader, Screen, TAB_BAR_SPACE, useRefresh } from '@/components/layout';
import { ChipRow, EmptyState, Skeleton } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useT } from '@/lib/i18n';
import { useMyOrders } from '../hooks/useMyOrders';
import { ORDER_GROUPS, ORDER_GROUP_LABEL, type OrderGroup } from '../orders.types';
import { OrderRow } from './OrderRow';

/** The order list. One screen for Client, Partner and Specialist alike. */
export function OrdersScreen() {
  const t = useT();
  const [group, setGroup] = useState<OrderGroup | undefined>();
  const [search, setSearch] = useState('');
  const signedIn = useIsSignedIn();
  const { data, isLoading, isError, refetch } = useMyOrders(undefined, signedIn);
  const reload = useCallback(() => refetch(), [refetch]);
  const refreshControl = useRefresh(reload);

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

  // Browsing needs no account; a list of *your* orders does.
  if (!signedIn) {
    return (
      <Screen padded={false} edges={['top']} background="bg-field">
        <BrandHeader search={search} onSearch={setSearch} bell placeholder="Search orders..." />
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
    <Screen padded={false} edges={['top']} background="bg-field">
      <BrandHeader search={search} onSearch={setSearch} bell placeholder="Search orders..." />

      <ChipRow
        items={chips}
        activeId={group}
        onSelect={(id) => setGroup(id as OrderGroup | undefined)}
        loading={isLoading}
        solid
      />

      {isLoading ? (
        <View className="mx-2 mt-3 gap-2">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-20 w-full rounded-2xl" />
          ))}
        </View>
      ) : isError ? (
        <EmptyState title="Could not load your orders" actionLabel="Try again" onAction={reload} />
      ) : (
        // One white card holding every row, with the canvas showing down both
        // sides and a hairline of canvas between the rows (owner's screen).
        <View className="mx-2 mt-3 flex-1 overflow-hidden rounded-2xl bg-white">
          <FlashList
            data={shown}
            keyExtractor={(order) => order.id}
            renderItem={({ item }) => <OrderRow order={item} />}
            refreshControl={refreshControl}
            contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
            ItemSeparatorComponent={() => <View className="h-px bg-field" />}
            ListEmptyComponent={<EmptyState title="Nothing here yet" />}
          />
        </View>
      )}
    </Screen>
  );
}
