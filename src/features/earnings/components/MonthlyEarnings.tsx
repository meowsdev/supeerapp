import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type { EarningMonth } from '../earnings.types';

/** "2026-12" as "December 2026", in en-GB like every other date here. */
function monthLabel(month: string): string {
  const [year, index] = month.split('-').map(Number);
  return new Date(year, index - 1, 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });
}

/** The last six months, newest first: what each one left after commission. */
export function MonthlyEarnings({ months }: { months: EarningMonth[] }) {
  const t = useT();
  if (months.length === 0) return null;

  return (
    <View className="gap-2">
      <AppText variant="label">{t('Month by month')}</AppText>

      <View className="overflow-hidden rounded-2xl bg-white">
        {[...months].reverse().map((row, index) => (
          <View
            key={row.month}
            className={`flex-row items-center justify-between gap-3 px-3.5 py-3 ${
              index === 0 ? '' : 'border-t border-line'
            }`}
          >
            <View className="min-w-0 flex-1 gap-0.5">
              <AppText variant="bodyStrong">{monthLabel(row.month)}</AppText>
              <AppText variant="caption" className="text-muted">
                {`${row.orders} ${t('jobs')} · ${t('commission')} ${formatAmount(row.commission)}`}
              </AppText>
            </View>
            <AppText variant="bodyStrong" className={row.net > 0 ? 'text-primary' : 'text-muted'}>
              {formatAmount(row.net)}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
