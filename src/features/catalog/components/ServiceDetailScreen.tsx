import { useCallback } from 'react';
import { View } from 'react-native';
import { Header, Refreshable, Screen } from '@/components/layout';
import { AppText, EmptyState, Skeleton } from '@/components/ui';
import { ScheduleBar } from '@/features/order-placement/components/ScheduleBar';
import { useT } from '@/lib/i18n';
import { useMainService } from '../hooks/useCatalog';
import { CustomOrderCard } from './CustomOrderCard';
import { PackageCard } from './PackageCard';

/**
 * One service: every package under it, each with its own options and price.
 * Tap a package to see everything about it; Tap to Schedule to order it.
 */
export function ServiceDetailScreen({ id }: { id: string }) {
  const t = useT();
  const { data, isLoading, isError, refetch } = useMainService(id);
  const reload = useCallback(() => refetch(), [refetch]);

  if (isLoading) {
    return (
      <Screen padded={false} edges={['top']}>
        <Header title="Service" showBack />
        <View className="gap-3 p-4">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-32 w-full rounded-2xl" />
          ))}
        </View>
      </Screen>
    );
  }

  if (isError || !data) {
    return (
      <Screen padded={false} edges={['top']}>
        <Header title="Service" showBack />
        <EmptyState
          title="Could not load this service"
          actionLabel="Try again"
          onAction={reload}
        />
      </Screen>
    );
  }

  const packages = data.services ?? [];

  return (
    <Screen padded={false} edges={['top']}>
      <Header title={data.name} showBack />

      <Refreshable onRefresh={reload} contentContainerStyle={{ padding: 12, gap: 10 }}>
        {packages.map((pack) => (
          <PackageCard key={pack.id} mainServiceId={id} pack={pack} />
        ))}

        {packages.length === 0 ? (
          <AppText variant="caption" className="p-6 text-center">
            {t('No package has been added yet.')}
          </AppText>
        ) : null}

        <CustomOrderCard mainServiceId={id} />
      </Refreshable>

      <View className="px-3 pb-2">
        <ScheduleBar mainServiceId={id} />
      </View>
    </Screen>
  );
}
