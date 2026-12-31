import { View } from 'react-native';
import { AppText, SoftBadge } from '@/components/ui';
import { formatAmount, formatDate } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type { EarningRow } from '../earnings.types';

/** The one line that shows how a job's income was worked out. */
function sumLine(row: EarningRow, t: (text: string) => string) {
  const parts = [`${t('Bill')} ${formatAmount(row.billed)}`];
  if ((row.costs ?? 0) > 0) parts.push(`− ${t('parts')} ${formatAmount(row.costs ?? 0)}`);
  parts.push(`− ${t('commission')} ${formatAmount(row.commission)}`);
  if (row.tip > 0) parts.push(`+ ${t('tip')} ${formatAmount(row.tip)}`);
  return parts.join(' ');
}

/** The newest finished jobs and what each one left the worker. */
export function RecentJobs({ rows }: { rows: EarningRow[] }) {
  const t = useT();

  return (
    <View className="gap-2">
      <AppText variant="label">{t('Recent jobs')}</AppText>

      {rows.length === 0 ? (
        <View className="rounded-2xl bg-white p-4">
          <AppText variant="caption" className="text-muted">
            {t('No finished jobs yet.')}
          </AppText>
        </View>
      ) : (
        rows.map((row) => (
          <View key={row.orderId} className="gap-1 rounded-2xl bg-white p-3.5">
            <View className="flex-row items-start justify-between gap-3">
              <View className="min-w-0 flex-1 gap-0.5">
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {row.serviceName}
                </AppText>
                <AppText variant="caption" className="text-muted">
                  {`#${row.referenceCode} · ${formatDate(row.completedAt)}`}
                </AppText>
              </View>
              <View className="shrink-0 items-end gap-1">
                <AppText variant="bodyStrong" className="text-primary">
                  {formatAmount(row.net)}
                </AppText>
                <SoftBadge label={t(row.paymentMode === 'CASH' ? 'Cash' : 'Online')} />
              </View>
            </View>
            <AppText variant="caption" className="text-muted">
              {sumLine(row, t)}
            </AppText>
          </View>
        ))
      )}
    </View>
  );
}
