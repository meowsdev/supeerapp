import { FlashList } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { View } from 'react-native';
import { TAB_BAR_SPACE, useChromeScroll, useRefresh } from '@/components/layout';
import { EmptyState, ROW_GAP, ROW_GUTTER, Skeleton, placeInStack } from '@/components/ui';
import { queryKeys } from '@/constants/query-keys';
import type { ServiceKind } from '@/features/catalog/catalog.types';
import { PinnedSupportHeader } from '@/features/support/components/PinnedSupportHeader';
import { usePartnerDirectory } from '../hooks/usePartners';
import type { PartnerFiltersState } from '../hooks/usePartnerFilters';
import type { DirectoryPartner } from '../partners.types';
import { PartnerCard } from './PartnerCard';

/**
 * Who does this work: the partners left after the kind, the category and its service. Open to a
 * signed-out person the whole way down — only tapping a partner asks who they are.
 */
export function PartnerList({
  kind,
  filters,
  search,
  onOpen,
}: {
  kind: ServiceKind;
  filters: PartnerFiltersState;
  /** The header's search pill: here it narrows the list by the partner's name. */
  search: string;
  onOpen: (partner: DirectoryPartner) => void;
}) {
  const partners = usePartnerDirectory({
    kind,
    categoryId: filters.categoryId,
    serviceId: filters.serviceId,
    search: search.trim() || undefined,
  });

  /* A pull reloads the whole band: the category chips above the list come from the catalog, and the
     services behind the "All Services" list from the directory's own keys. */
  const queryClient = useQueryClient();
  const refreshControl = useRefresh(() =>
    Promise.all([
      partners.refetch(),
      queryClient.invalidateQueries({ queryKey: queryKeys.catalog.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.partners.all }),
    ])
  );
  const chromeScroll = useChromeScroll();
  const shown = partners.data ?? [];

  if (partners.isLoading) {
    // The same stack the cards will fill, so nothing shifts when they land.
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

  if (partners.isError) {
    return (
      <View className="flex-1">
        <View style={{ paddingHorizontal: ROW_GUTTER }}>
          <PinnedSupportHeader alone />
        </View>
        <EmptyState
          title="Could not load the partners"
          actionLabel="Try again"
          onAction={partners.refetch}
        />
      </View>
    );
  }

  return (
    <FlashList
      data={shown}
      keyExtractor={(partner) => partner.userId}
      renderItem={({ item, index }) => (
        <PartnerCard
          partner={item}
          place={placeInStack(index, shown.length, true)}
          onPress={() => onOpen(item)}
        />
      )}
      ListHeaderComponent={<PinnedSupportHeader alone={shown.length === 0} />}
      refreshControl={refreshControl}
      {...chromeScroll}
      contentContainerStyle={{ paddingHorizontal: ROW_GUTTER, paddingBottom: TAB_BAR_SPACE }}
      ItemSeparatorComponent={() => <View style={{ height: ROW_GAP }} />}
      ListEmptyComponent={<EmptyState title="No partners here yet" />}
      keyboardShouldPersistTaps="handled"
    />
  );
}
