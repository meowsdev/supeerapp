import { View } from 'react-native';
import { AppText, Button, SoftBadge } from '@/components/ui';
import { formatAmount, formatDate } from '@/lib/format';
import { useT } from '@/lib/i18n';
import {
  PAYOUT_METHOD_LABEL,
  WITHDRAWAL_STATUS_LABEL,
  type WithdrawalRequest,
} from '../earnings.types';

/** Where this one was asked to be sent: "bKash 01712345678 · Md Karim". */
function destination(item: WithdrawalRequest) {
  const where = item.method === 'BANK' ? (item.bankName ?? 'Bank') : PAYOUT_METHOD_LABEL[item.method];
  return `${where} ${item.accountNumber} · ${item.accountName}`;
}

/** The worker's own withdrawal requests, newest first, with the one they can take back. */
export function WithdrawalList({
  items,
  cancelling,
  onCancel,
}: {
  items: WithdrawalRequest[];
  cancelling: boolean;
  onCancel: (id: string) => void;
}) {
  const t = useT();
  if (items.length === 0) return null;

  return (
    <View className="gap-2">
      <AppText variant="label">{t('Withdrawals')}</AppText>

      {items.slice(0, 10).map((item) => (
        <View key={item.id} className="gap-1 rounded-2xl bg-white p-3.5">
          <View className="flex-row items-center justify-between gap-2">
            <AppText variant="bodyStrong">{formatAmount(Number(item.amount))}</AppText>
            <SoftBadge label={t(WITHDRAWAL_STATUS_LABEL[item.status])} />
          </View>

          <AppText variant="caption" className="text-muted">
            {`${destination(item)} · ${formatDate(item.createdAt)}`}
          </AppText>

          {item.transactionRef ? (
            <AppText variant="caption">{`${t('Transaction ID')}: ${item.transactionRef}`}</AppText>
          ) : null}

          {item.status === 'REJECTED' && item.reviewNote ? (
            <AppText variant="caption" className="text-danger">
              {`${t('Reason')}: ${item.reviewNote}`}
            </AppText>
          ) : null}

          {item.status === 'PENDING' ? (
            <Button
              label={t('Take it back')}
              variant="danger"
              size="sm"
              disabled={cancelling}
              onPress={() => onCancel(item.id)}
              className="self-start"
            />
          ) : null}
        </View>
      ))}
    </View>
  );
}
