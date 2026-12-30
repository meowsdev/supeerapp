import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { isSettled, type ApiOrder } from '@/features/orders/orders.types';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { ChatCard } from './ChatCard';

/** What the money was sent by, in the words the client knows. */
const METHOD_LABEL: Record<string, string> = {
  CASH: 'cash',
  ONLINE: 'online',
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  CARD: 'card',
};

function Line({ label, value }: { label: string; value: string }) {
  const t = useT();
  return (
    <View className="flex-row justify-between gap-3">
      <AppText variant="body" className="text-muted">
        {t(label)}
      </AppText>
      <AppText variant="body">{value}</AppText>
    </View>
  );
}

/**
 * What was paid in the end, and how much of it was a tip — master-web's
 * `PaymentSummaryCard`. The client and the worker read the same figures, so
 * neither has to work them out.
 */
export function PaymentSummaryCard({ order }: { order: ApiOrder }) {
  const t = useT();
  if (!isSettled(order)) return null;

  const bill = Number(order.serviceAmountPaid ?? 0);
  const tip = Number(order.tipAmount ?? 0);
  const advance = (order.advancePayments ?? []).reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  );
  const paid = bill - advance + tip;

  return (
    <ChatCard title="The service is complete!" state="Paid">
      <Line label="Service and parts" value={formatAmount(bill)} />
      {advance > 0 ? (
        <Line label="Advance (already paid)" value={`−${formatAmount(advance)}`} />
      ) : null}
      <Line label="Tip" value={tip > 0 ? formatAmount(tip) : t('none')} />
      <Line
        label={advance > 0 ? 'Final payment' : 'Total payment'}
        value={formatAmount(paid)}
      />
      <Line
        label="Paid by"
        value={t(METHOD_LABEL[order.paymentMode ?? ''] ?? order.paymentMode ?? '')}
      />
    </ChatCard>
  );
}
