import { useMemo } from 'react';
import { FlashList } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { View } from 'react-native';
import { TAB_BAR_SPACE, useChromeScroll, useRefresh } from '@/components/layout';
import { EmptyState, ROW_GAP, ROW_GUTTER, Skeleton, placeInStack } from '@/components/ui';
import { queryKeys } from '@/constants/query-keys';
import { PinnedSupportHeader } from '@/features/support/components/PinnedSupportHeader';
import { useMainServices } from '../hooks/useCatalog';
import type { ServiceKind } from '../catalog.types';
import { ServiceRow } from './ServiceRow';

/**
 * The catalog itself: the services of one kind, narrowed to the picked category, with the office's
 * own chat pinned above them.
 */
export function ServiceList({
  kind,
  groupId,
  search,
}: {
  kind: ServiceKind;
  groupId?: string;
  /** The header's search pill: here it narrows the list by the service's name. */
  search: string;
}) {
  const { services, isLoading, isError, refetch } = useMainServices(kind, groupId);

  const shown = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return services;
    return services.filter((service) => service.name.toLowerCase().includes(needle));
  }, [services, search]);

  /* A pull reloads the whole band, not only the rows: the category chips above the list are part of
     the same view, and a stale chip is as wrong as a stale row. */
  const queryClient = useQueryClient();
  const refreshControl = useRefresh(() =>
    Promise.all([refetch(), queryClient.invalidateQueries({ queryKey: queryKeys.catalog.all })])
  );
  const chromeScroll = useChromeScroll();

  if (isLoading) {
    // The same stack the rows will fill, so nothing shifts when they land.
    return (
      <View style={{ paddingHorizontal: ROW_GUTTER }}>
        <PinnedSupportHeader alone={false} />
        <View style={{ gap: ROW_GAP }}>
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-[92px] w-full rounded-[4px]" />
          ))}
        </View>
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1">
        <View style={{ paddingHorizontal: ROW_GUTTER }}>
          <PinnedSupportHeader alone />
        </View>
        <EmptyState title="Could not load the services" actionLabel="Try again" onAction={refetch} />
      </View>
    );
  }

  return (
    <FlashList
      data={shown}
      keyExtractor={(service) => service.id}
      renderItem={({ item, index }) => (
        <ServiceRow
          service={item}
          place={placeInStack(index, shown.length, true)}
          onPress={() => router.push({ pathname: '/service/[id]', params: { id: item.id } })}
        />
      )}
      ListHeaderComponent={<PinnedSupportHeader alone={shown.length === 0} />}
      refreshControl={refreshControl}
      {...chromeScroll}
      contentContainerStyle={{ paddingHorizontal: ROW_GUTTER, paddingBottom: TAB_BAR_SPACE }}
      ItemSeparatorComponent={() => <View style={{ height: ROW_GAP }} />}
      ListEmptyComponent={<EmptyState title="No services here yet" />}
      keyboardShouldPersistTaps="handled"
    />
  );
}
