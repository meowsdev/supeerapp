import { useMemo } from 'react';
import { FlashList } from '@shopify/flash-list';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { TAB_BAR_SPACE, useChromeScroll, useRefresh } from '@/components/layout';
import {
  AppText,
  ChipRow,
  Dropdown,
  EmptyState,
  ROW_GAP,
  ROW_GUTTER,
  RemotePicture,
  Skeleton,
  placeInStack,
} from '@/components/ui';
import { useMainServices } from '@/features/catalog/hooks/useCatalog';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { usePartnerDirectory, useCategoryServices } from '../hooks/useInbox';
import type { useDirectoryFilters } from '../hooks/useDirectoryFilters';
import type { DirectoryPartner } from '../inbox.types';
import { PartnerCard } from './PartnerCard';

/** The category picture in a chip: square with soft corners, inside the 44px pill. */
const CHIP_ICON = 26;

/**
 * Who does this work: the category chips, the services under the picked one, and the partners left after
 * both. Open to a signed-out person the whole way down — only tapping a partner asks who they are.
 */
export function PartnerDirectory({
  filters,
  search,
  onOpen,
}: {
  filters: ReturnType<typeof useDirectoryFilters>;
  search: string;
  onOpen: (partner: DirectoryPartner) => void;
}) {
  const t = useT();
  const { services: categories, isLoading: categoriesLoading } = useMainServices('DIGITAL');
  const subServices = useCategoryServices(filters.categoryId);
  const partners = usePartnerDirectory({ ...filters.query, search: search.trim() || undefined });

  const refreshControl = useRefresh(async () => {
    await Promise.all([partners.refetch(), subServices.refetch()]);
  });
  const chromeScroll = useChromeScroll();

  const chips = useMemo(
    () =>
      categories.map((category) => ({
        id: category.id,
        label: category.name,
        leading: category.iconUrl ? (
          <RemotePicture source={category.iconUrl} size={CHIP_ICON} rounded={8} />
        ) : undefined,
      })),
    [categories]
  );

  const picked = subServices.data?.find((service) => service.id === filters.serviceId);

  return (
    <>
      <ChipRow
        items={chips}
        loading={categoriesLoading}
        activeId={filters.categoryId}
        onSelect={filters.pickCategory}
        // The services of the picked category, pinned where the chips end. No category, nothing to list.
        trailing={
          filters.categoryId ? (
            <Dropdown
              items={[
                { key: '', label: t('All Services') },
                ...(subServices.data ?? []).map((service) => ({
                  key: service.id,
                  label: service.name,
                })),
              ]}
              selectedKey={filters.serviceId ?? ''}
              onSelect={(key) => filters.pickService(key || undefined)}
            >
              <View className="h-11 flex-row items-center gap-1.5 rounded-full border border-line bg-white px-4">
                <AppText variant="bodyStrong" numberOfLines={1} className="max-w-[96px]">
                  {picked?.name ?? t('All Services')}
                </AppText>
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  size={18}
                  color={colors.ink}
                  strokeWidth={2}
                />
              </View>
            </Dropdown>
          ) : undefined
        }
      />

      {partners.isLoading ? (
        <View style={{ paddingHorizontal: ROW_GUTTER, gap: ROW_GAP }}>
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-[92px] w-full rounded-[4px]" />
          ))}
        </View>
      ) : partners.isError ? (
        <EmptyState
          title="Could not load the partners"
          actionLabel="Try again"
          onAction={partners.refetch}
        />
      ) : (
        <FlashList
          data={partners.data ?? []}
          keyExtractor={(partner) => partner.userId}
          renderItem={({ item, index }) => (
            <PartnerCard
              partner={item}
              place={placeInStack(index, partners.data?.length ?? 0)}
              onPress={() => onOpen(item)}
            />
          )}
          refreshControl={refreshControl}
          {...chromeScroll}
          contentContainerStyle={{ paddingHorizontal: ROW_GUTTER, paddingBottom: TAB_BAR_SPACE }}
          ItemSeparatorComponent={() => <View style={{ height: ROW_GAP }} />}
          ListEmptyComponent={<EmptyState title="No partners here yet" />}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </>
  );
}
