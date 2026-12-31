import { WalletNotFound01Icon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { CollapsingChrome, Header, Refreshable, Screen, useChromeScroll } from '@/components/layout';
import { TAB_BAR_SPACE } from '@/components/layout/tab-bar-metrics';
import { EmptyState, LoadingState, Skeleton } from '@/components/ui';
import { queryKeys } from '@/constants/query-keys';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { useEarnings } from '../hooks/useEarnings';
import { useWithdrawals } from '../hooks/useWithdrawals';
import { BalanceCard } from './BalanceCard';
import { DueBanner } from './DueBanner';
import { EarningsStats } from './EarningsStats';
import { MonthlyEarnings } from './MonthlyEarnings';
import { RecentJobs } from './RecentJobs';
import { WithdrawalList } from './WithdrawalList';
import { WithdrawSheet } from './WithdrawSheet';

/**
 * The Wallet tab: the partner's own money. What they owe first, then what is
 * theirs and how to take it out, then what they have earned. Every figure
 * comes from the endpoints master-web's earnings tab already uses.
 */
export function WalletScreen() {
  const t = useT();
  const role = useAuthStore((state) => state.activeRole);
  const queryClient = useQueryClient();
  const earnings = useEarnings();
  const { list, request, cancel } = useWithdrawals();
  const [withdrawing, setWithdrawing] = useState(false);
  const chromeScroll = useChromeScroll();

  if (role !== 'PARTNER') {
    return (
      <Screen padded={false}>
        <Header title="Wallet" />
        <EmptyState
          icon={WalletNotFound01Icon}
          title="This is a partner's wallet"
          hint="Your payments are in your profile."
        />
      </Screen>
    );
  }

  const data = earnings.data;
  const withdrawals = list.data ?? [];
  const wallet = data?.wallet;
  const total = wallet
    ? (wallet.totalBalance ?? wallet.availableForWithdrawal + wallet.pendingClearance)
    : 0;
  const hasPending = withdrawals.some((item) => item.status === 'PENDING');

  return (
    <Screen padded={false}>
      <CollapsingChrome>
        <Header title="Wallet" />
      </CollapsingChrome>

      <Refreshable
        onRefresh={async () => {
          await queryClient.invalidateQueries({ queryKey: queryKeys.earnings.all });
        }}
        {...chromeScroll}
        contentContainerClassName="gap-4 px-4 pt-2"
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
      >
        {earnings.isPending ? (
          <>
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
            <LoadingState label={t('Loading your wallet')} />
          </>
        ) : !data || !wallet ? (
          <EmptyState
            icon={WalletNotFound01Icon}
            title="The wallet could not be loaded"
            hint="Pull down to try again."
          />
        ) : (
          <>
            <DueBanner dueAmount={data.summary.dueAmount} />

            <BalanceCard
              wallet={wallet}
              canWithdraw={!hasPending && total >= wallet.minWithdrawal}
              pendingNote={hasPending}
              onWithdraw={() => setWithdrawing(true)}
            />

            <WithdrawalList
              items={withdrawals}
              cancelling={cancel.isPending}
              onCancel={(id) => cancel.mutate(id)}
            />

            <EarningsStats summary={data.summary} />
            <MonthlyEarnings months={data.monthly} />
            <RecentJobs rows={data.transactions} />

            <WithdrawSheet
              open={withdrawing}
              total={total}
              available={wallet.availableForWithdrawal}
              minimum={wallet.minWithdrawal}
              clearances={wallet.upcomingClearances ?? []}
              sending={request.isPending}
              onClose={() => setWithdrawing(false)}
              onSubmit={(input) =>
                request.mutate(input, { onSuccess: () => setWithdrawing(false) })
              }
            />
          </>
        )}
      </Refreshable>
    </Screen>
  );
}
