import { useCallback } from 'react';
import { View } from 'react-native';
import { Header, Refreshable, Screen } from '@/components/layout';
import { AppText, EmptyState, Skeleton } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useClientDue } from '../hooks/useClientDue';
import { DueOrderCard } from './DueOrderCard';
import { MyPaymentsSection } from './MyPaymentsSection';

/**
 * "What I owe": every order of theirs that still owes money, each payable on
 * its own. The web keeps this behind Pay Now in the profile header; on a
 * phone it is a screen, because the payment forms need the room.
 *
 * Cash is untouched: whoever did the work can still be paid in cash when it
 * is done, and this screen says so.
 */
export function DueScreen() {
  const t = useT();
  const signedIn = useIsSignedIn();
  const { orders, total, isLoading, isLoaded, refetch } = useClientDue();

  const reload = useCallback(async () => {
    await refetch();
  }, [refetch]);

  if (!signedIn) {
    return (
      <Screen padded={false} edges={['top']}>
        <Header title="What I owe" showBack />
        <EmptyState title="Log in to see what you owe" />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['top']}>
      <Header title="What I owe" showBack />

      <Refreshable onRefresh={reload} contentContainerClassName="gap-2.5 px-3 pb-6">
        <View className="gap-1 rounded-2xl bg-white p-4">
          <AppText variant="label">{t('Due')}</AppText>
          {isLoading ? (
            <Skeleton className="h-9 w-36 rounded-lg" />
          ) : (
            <AppText variant="title" className="text-danger">
              {formatAmount(total)}
            </AppText>
          )}
          <AppText variant="caption">
            {total > 0
              ? t('Pay online here, or in cash to whoever does the work when it is finished.')
              : t('Nothing is owed right now.')}
          </AppText>
        </View>

        {isLoaded && orders.length === 0 ? null : isLoading ? (
          <Skeleton className="h-28 w-full rounded-2xl" />
        ) : (
          orders.map((order) => <DueOrderCard key={order.id} order={order} />)
        )}

        <MyPaymentsSection />
      </Refreshable>
    </Screen>
  );
}
