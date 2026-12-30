import { View } from 'react-native';
import { AppText } from '@/components/ui';
import type { ApiOrder, OrderAdvancePayment } from '@/features/orders/orders.types';
import { formatAmount, formatTime } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { ChatCard } from './ChatCard';

/** How a payment's method reads; anything else shows the backend's own word. */
const METHOD_LABEL: Record<string, string> = {
  CASH: 'cash',
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  CARD: 'card',
};

/** One line of the receipt: what it is, and the money beside it. */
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
 * The receipt of one payment made before the job closed: what was paid, how,
 * the bill at that moment, what had been paid by then and what was left.
 * The figures are frozen at the payment, so a charge added later never
 * rewrites an old receipt (master-web's `AdvancePaymentCard`).
 */
export function AdvancePaymentCard({
  order,
  payment,
  isMine,
}: {
  order: ApiOrder;
  payment: OrderAdvancePayment;
  /** The client's own payment reads as theirs; the worker sees the same figures. */
  isMine: boolean;
}) {
  const t = useT();
  const bill = Number(payment.totalAtPayment ?? order.totalPrice ?? 0);
  const dueAfter = Number(payment.dueAfter ?? 0);

  return (
    <ChatCard title={isMine ? 'Advance payment complete' : 'The client paid an advance'}>
      <Line label="This payment" value={formatAmount(Number(payment.amount))} />
      <Line label="Paid by" value={t(METHOD_LABEL[payment.method] ?? payment.method)} />
      <Line label="Total bill" value={formatAmount(bill)} />
      <Line label="Paid so far" value={formatAmount(bill - dueAfter)} />

      <View className="mt-1 flex-row items-center justify-between gap-3 border-t border-line pt-2">
        <AppText variant="caption" className="text-muted">
          {formatTime(payment.createdAt)}
        </AppText>
        <AppText variant="bodyStrong">
          {`${t('Due')}: ${formatAmount(dueAfter)}`}
        </AppText>
      </View>
    </ChatCard>
  );
}
