import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { QUOTE_ITEM_TYPE_LABEL, type OrderQuoteItem } from '../../quote.types';

/**
 * A sent price, line by line, and its total — the quotation's own body, the
 * same lines the web lists: what it is, how many, what it is for, and the
 * ones that may not be needed, which are listed but never counted.
 */
export function QuoteLines({ items, total }: { items: OrderQuoteItem[]; total: string | number }) {
  const t = useT();
  const optional = items
    .filter((item) => item.isOptional)
    .reduce((sum, item) => sum + Number(item.amount), 0);

  return (
    <View className="gap-1.5">
      {items.map((item, index) => (
        <View key={`${index}-${item.label}`} className="flex-row justify-between gap-3">
          <View className="shrink">
            <AppText variant="body" className={item.isOptional ? 'text-muted' : ''}>
              {item.label}
              {item.quantity ? ` × ${item.quantity}` : ''}
            </AppText>
            {item.purpose ? (
              <AppText variant="caption" className="text-muted">
                {item.purpose}
              </AppText>
            ) : null}
            {item.type || item.isOptional ? (
              <AppText variant="caption" className="text-muted">
                {[item.type ? t(QUOTE_ITEM_TYPE_LABEL[item.type]) : null, item.isOptional ? t('If needed') : null]
                  .filter(Boolean)
                  .join(' · ')}
              </AppText>
            ) : null}
          </View>
          <AppText variant="body" className="shrink-0">
            {formatAmount(Number(item.amount))}
          </AppText>
        </View>
      ))}

      <View className="mt-1 flex-row justify-between gap-3 border-t border-line pt-2">
        <AppText variant="bodyStrong">{t('Total')}</AppText>
        <AppText variant="bodyStrong" className="text-primary">
          {formatAmount(Number(total))}
        </AppText>
      </View>

      {optional > 0 ? (
        <AppText variant="caption" className="text-right text-muted">
          {`${formatAmount(optional)} ${t('more if needed')}`}
        </AppText>
      ) : null}
    </View>
  );
}
