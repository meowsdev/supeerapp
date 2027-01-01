import { useMemo } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, ChipRow, Dropdown, RemotePicture } from '@/components/ui';
import { useMainServices } from '@/features/catalog/hooks/useCatalog';
import type { ServiceKind } from '@/features/catalog/catalog.types';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useCategoryServices } from '../hooks/usePartners';
import type { PartnerFiltersState } from '../hooks/usePartnerFilters';

/** The category picture in a chip: square with soft corners, inside the 44px pill. */
const CHIP_ICON = 26;

/**
 * What the partner list is narrowed by: the categories of this kind of work, and — once one is
 * picked — its services, pinned where the chips end. It sits in the same band the catalog's chips
 * sit in, so the two halves of the tab have one filter row between them.
 */
export function PartnerCategoryChips({
  kind,
  filters,
}: {
  kind: ServiceKind;
  filters: PartnerFiltersState;
}) {
  const t = useT();
  const { services: categories, isLoading } = useMainServices(kind);
  const subServices = useCategoryServices(filters.categoryId);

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
    <ChipRow
      items={chips}
      loading={isLoading}
      activeId={filters.categoryId}
      onSelect={filters.pickCategory}
      // No category picked, nothing to list.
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
              <HugeiconsIcon icon={ArrowDown01Icon} size={18} color={colors.ink} strokeWidth={2} />
            </View>
          </Dropdown>
        ) : undefined
      }
    />
  );
}
