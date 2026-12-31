import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import type { OrderSummary } from '@/features/orders/orders.types';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useLatestProof } from '../hooks/useManualPayment';
import { PaymentMethods } from './PaymentMethods';
import { ProofStatusNote } from './ProofStatusNote';

/**
 * One order that still owes money: what it is, what is left, and the way to
 * pay it. The ways to pay open only when asked for, so a list of five orders
 * is five lines and not five forms.
 *
 * **A payment already sent and waiting for the office is said so here, and
 * Pay Now is not offered** (owner, 2026-12-31). A manual bKash payment clears
 * the due only once the office confirms it, so until then the order is still
 * in this list for its full amount -- and a row that goes on saying "Pay Now"
 * is how the same bill gets paid twice.
 */
export function DueOrderCard({ order }: { order: OrderSummary }) {
  const t = useT();
  const [isPaying, setIsPaying] = useState(false);
  const proof = useLatestProof('ORDER_ADVANCE', order.id, order.isPayable);
  const isWaitingForOffice = proof?.status === 'PENDING';

  return (
    <View className="gap-3 rounded-2xl bg-white p-4">
      <View className="flex-row items-start justify-between gap-2">
        <View className="min-w-0 flex-1">
          <AppText variant="bodyStrong" numberOfLines={1}>
            {`#${order.code}`}
          </AppText>
          <AppText variant="caption" numberOfLines={1}>
            {order.title}
          </AppText>
        </View>
        <AppText variant="heading">{formatAmount(order.dueAmount)}</AppText>
      </View>

      {!order.isPayable ? (
        <AppText variant="caption" className="text-warning">
          {t('You can pay here once a partner has taken the order.')}
        </AppText>
      ) : isWaitingForOffice ? (
        <ProofStatusNote proof={proof} />
      ) : isPaying ? (
        <PaymentMethods
          purpose="ORDER_ADVANCE"
          orderId={order.id}
          amount={order.dueAmount}
          submitLabel={`${t('I have sent')} ${formatAmount(order.dueAmount)}`}
        />
      ) : (
        <View className="gap-3">
          {/* A refused payment says why, right above the button that sends the next one. */}
          {proof ? <ProofStatusNote proof={proof} /> : null}
          <Button label={t('Pay Now')} variant="ink" size="sm" onPress={() => setIsPaying(true)} />
        </View>
      )}
    </View>
  );
}
