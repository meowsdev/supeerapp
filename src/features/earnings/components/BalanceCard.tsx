import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { clearanceByDay } from '../clearance';
import type { WalletCard } from '../earnings.types';

/** One of the three figures under the balance. */
function Figure({ label, value, lead = false }: { label: string; value: string; lead?: boolean }) {
  const t = useT();

  return (
    <View className="flex-1 gap-0.5 px-3 py-2.5">
      <AppText variant="caption" className="text-muted">
        {t(label)}
      </AppText>
      <AppText variant="bodyStrong" className={lead ? 'text-primary' : ''}>
        {value}
      </AppText>
    </View>
  );
}

/**
 * The partner's money: everything that is theirs, then the three figures that
 * explain it, then why part of it cannot go yet. Online money counts at once;
 * only withdrawing waits for each job's revision period to end.
 */
export function BalanceCard({
  wallet,
  canWithdraw,
  pendingNote,
  onWithdraw,
}: {
  wallet: WalletCard;
  canWithdraw: boolean;
  /** Shown instead of the rules line while a request is waiting. */
  pendingNote: boolean;
  onWithdraw: () => void;
}) {
  const t = useT();
  const total = wallet.totalBalance ?? wallet.availableForWithdrawal + wallet.pendingClearance;
  const heldDays = clearanceByDay(wallet.upcomingClearances ?? []);

  return (
    <View className="overflow-hidden rounded-2xl bg-white hairline border-line">
      <View className="flex-row items-center justify-between gap-3 p-4">
        <View className="gap-0.5">
          <AppText variant="caption" className="text-muted">
            {t('Total balance')}
          </AppText>
          <AppText variant="title">{formatAmount(total)}</AppText>
        </View>
        <Button label={t('Withdraw')} disabled={!canWithdraw} onPress={onWithdraw} />
      </View>

      <View className="flex-row border-t border-line">
        <Figure label="Available" value={formatAmount(wallet.availableForWithdrawal)} lead />
        <Figure label="Requested" value={formatAmount(wallet.pendingWithdrawal)} />
        <Figure label="Withdrawn" value={formatAmount(wallet.withdrawn)} />
      </View>

      {wallet.pendingClearance > 0 ? (
        <View className="gap-1 border-t border-line bg-surface px-4 py-2.5">
          <AppText variant="caption">
            {`${t('On hold')} ${formatAmount(wallet.pendingClearance)} · ${t('frees up when the revision period ends')}`}
          </AppText>
          {heldDays.map((day) => (
            <View key={day.when} className="flex-row justify-between gap-2">
              <AppText variant="caption" className="text-muted">
                {t(day.when)}
              </AppText>
              <AppText variant="caption">{formatAmount(day.amount)}</AppText>
            </View>
          ))}
        </View>
      ) : null}

      <View className="border-t border-line px-4 py-2.5">
        <AppText variant="caption" className="text-muted">
          {pendingNote
            ? t('A request is waiting. You can ask again once it is settled.')
            : `${t('Withdrawable after')} ${wallet.clearanceDays} ${t('days · least')} ${formatAmount(wallet.minWithdrawal)}`}
        </AppText>
      </View>
    </View>
  );
}
