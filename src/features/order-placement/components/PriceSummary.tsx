import { MoneyBag02Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, SectionCard, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { formatAmount } from '@/lib/format';
import type { PriceQuote } from '../placement.types';

type Props = {
  quote?: PriceQuote;
  loading?: boolean;
  error?: string | null;
};

/** The price, as the backend works it out. The app never adds it up itself. */
export function PriceSummary({ quote, loading, error }: Props) {
  const t = useT();

  return (
    <SectionCard title="Price" icon={MoneyBag02Icon}>
      {loading ? (
        <Skeleton className="h-20 w-full rounded-xl" />
      ) : error ? (
        <AppText variant="body" className="text-danger">
          {error}
        </AppText>
      ) : quote ? (
        <View className="overflow-hidden rounded-xl bg-surface">
          {quote.lines.map((line) => (
            <View
              key={`${line.label}-${line.unitPrice}`}
              className="flex-row items-center justify-between border-b border-white px-3.5 py-3"
            >
              <AppText variant="body" className="flex-1 text-muted" numberOfLines={1}>
                {line.count > 1 ? `${line.label} × ${line.count}` : line.label}
              </AppText>
              <AppText variant="body">{formatAmount(line.amount)}</AppText>
            </View>
          ))}

          <View className="flex-row items-center justify-between px-3.5 py-3">
            <AppText variant="bodyStrong">{t('Total')}</AppText>
            <AppText variant="bodyStrong">{formatAmount(quote.total)}</AppText>
          </View>
        </View>
      ) : null}
    </SectionCard>
  );
}
