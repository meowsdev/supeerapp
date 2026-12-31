import { View } from 'react-native';
import { AppText, StatTile } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type { PartnerEarnings } from '../earnings.types';

/**
 * What the worker actually kept, and the figures behind it. A job's income is
 * its bill minus the approved parts and the platform's commission, plus the
 * tip — the parts money is paid back, so it was never income.
 */
export function EarningsStats({ summary }: { summary: PartnerEarnings['summary'] }) {
  const t = useT();
  const change = summary.thisMonth - summary.lastMonth;

  return (
    <View className="gap-3">
      <View className="gap-0.5 rounded-2xl bg-secondary p-4">
        <AppText variant="caption">{t('Net income')}</AppText>
        <AppText variant="title">{formatAmount(summary.netIncome)}</AppText>
        <AppText variant="caption">
          {`${summary.completedOrders} ${t('jobs · tips in, parts and commission out')}`}
        </AppText>
      </View>

      <View className="flex-row gap-2">
        <StatTile
          label="This month"
          value={formatAmount(summary.thisMonth)}
          hint={`${change >= 0 ? '+' : '−'}${formatAmount(Math.abs(change))} vs last month`}
        />
        <StatTile
          label="Expected income"
          value={formatAmount(summary.expectedEarnings)}
          hint={`${summary.activeOrders} running jobs`}
        />
      </View>

      <View className="flex-row gap-2">
        <StatTile label="Cash income" value={formatAmount(summary.cashIncome)} hint="Taken on site" />
        <StatTile
          label="Online income"
          value={formatAmount(summary.onlineIncome)}
          hint="In your balance"
        />
      </View>

      <View className="flex-row gap-2">
        <StatTile label="Tips" value={formatAmount(summary.tips)} />
        <StatTile label="Average order" value={formatAmount(summary.averageOrderValue)} />
      </View>

      <View className="flex-row gap-2">
        <StatTile label="Commission" value={formatAmount(summary.commissionPaid)} />
        <StatTile
          label="Parts / costs"
          value={formatAmount(summary.costsTotal ?? 0)}
          hint="Spent on the job, not income"
        />
      </View>
    </View>
  );
}
