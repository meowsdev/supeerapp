import { View } from 'react-native';
import { AppText, Skeleton } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useBkashNumber } from '../hooks/useManualPayment';

type Props = {
  /** The bill part to send. */
  amount: number;
  /** A tip sent with it (order completion only). */
  tipAmount?: number;
};

/**
 * The company's bKash Personal number and the exact amount to send. It is on
 * screen the whole time the form is open, so the number is never written from
 * memory. It can be held down to copy, which is how a phone copies text.
 */
export function BkashNumberCard({ amount, tipAmount = 0 }: Props) {
  const t = useT();
  const { data: bkashNumber, isLoading } = useBkashNumber();
  const total = amount + tipAmount;

  return (
    <View className="gap-1.5">
      <AppText variant="label" className="text-bkash">
        {`bKash Personal · ${t('Send Money')}`}
      </AppText>

      {isLoading || !bkashNumber ? (
        <Skeleton className="h-8 w-44 rounded-lg" />
      ) : (
        <AppText variant="title" selectable>
          {bkashNumber}
        </AppText>
      )}

      <AppText variant="bodyStrong">
        {`${t('To send')}: `}
        <AppText variant="bodyStrong" className="text-primary">
          {formatAmount(total)}
        </AppText>
        {tipAmount > 0 ? (
          <AppText variant="body" className="text-muted">
            {` (${t('bill')} ${formatAmount(amount)} + ${t('tip')} ${formatAmount(tipAmount)})`}
          </AppText>
        ) : null}
      </AppText>

      <AppText variant="caption">
        {t('Send money to this number, then give the transaction ID and a screenshot below. The office checks it and confirms.')}
      </AppText>
    </View>
  );
}
