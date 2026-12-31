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
import { ChipRow, EmptyState, Fab, RemotePicture, Skeleton } from '@/components/ui';
import { useMainServices, useServiceGroups } from '../hooks/useCatalog';
import type { ServiceKind } from '../catalog.types';
import { ServiceKindTabs } from './ServiceKindTabs';
import { ServiceRow } from './ServiceRow';

/** The category picture in a chip: square with soft corners, inside the 44px pill. */
const CHIP_ICON = 26;

/**
 * The app's first screen, open to everyone: the catalog, as the web shows it.
 * Nothing here asks who you are; the question comes at the order.
 *
 * The four bands above the list all have a fixed height, so the list starts in
 * the same place whether there is one service or a thousand. Reading a long
 * list rolls them away (`CollapsingChrome`); scrolling back brings them in.
 */
export function ServicesScreen() {
  const [kind, setKind] = useState<ServiceKind>('HOME');
  const [groupId, setGroupId] = useState<string | undefined>();
  const [search, setSearch] = useState('');

  const { groups, isLoading: groupsLoading, refetch: refetchGroups } = useServiceGroups(kind);
  const { services, isLoading, isError, refetch } = useMainServices(kind, groupId);

  const reload = useCallback(
    () => Promise.all([refetch(), refetchGroups()]),
    [refetch, refetchGroups]
  );
  const refreshControl = useRefresh(reload);
  const chromeScroll = useChromeScroll();

  /* The admin's own category picture rides in front of the name, as on the web.
     A category with nothing uploaded is its name alone — never a stand-in icon. */
  const chips = useMemo(
    () =>
      groups.map((group) => ({
        id: group.id,
        label: group.name,
        leading: group.iconUrl ? (
          <RemotePicture source={group.iconUrl} size={CHIP_ICON} rounded={8} />
        ) : undefined,
      })),
    [groups]
  );

  const shown = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return services;
    return services.filter((service) => service.name.toLowerCase().includes(needle));
  }, [services, search]);

  function pickKind(next: ServiceKind) {
    setKind(next);
    // A category belongs to one kind, so the chip cannot survive the switch.
    setGroupId(undefined);
  }

  return (
    <Screen padded={false} edges={['top']}>
      <CollapsingChrome>
        <BrandHeader search={search} onSearch={setSearch} />
        <ServiceKindTabs active={kind} onSelect={pickKind} />
        <ChipRow items={chips} loading={groupsLoading} activeId={groupId} onSelect={setGroupId} />
      </CollapsingChrome>

      {isLoading ? (
        <View className="gap-2 px-3">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-[80px] w-full rounded-xl" />
          ))}
        </View>
      ) : isError ? (
        <EmptyState
          title="Could not load the services"
          actionLabel="Try again"
          onAction={reload}
        />
      ) : (
        <FlashList
          data={shown}
          keyExtractor={(service) => service.id}
          renderItem={({ item }) => (
            <ServiceRow
              service={item}
              onPress={() => router.push({ pathname: '/service/[id]', params: { id: item.id } })}
            />
          )}
          refreshControl={refreshControl}
          {...chromeScroll}
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: TAB_BAR_SPACE }}
          ItemSeparatorComponent={() => <View className="h-1.5" />}
          ListEmptyComponent={<EmptyState title="No services here yet" />}
          keyboardShouldPersistTaps="handled"
        />
      )}

      {/* A custom request is open to a guest: the form asks for their number at the end. */}
      <Fab bottom={TAB_BAR_SPACE} onPress={() => router.push('/order/new')} />
    </Screen>
  );
}
