import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import type { OrderSummary } from '@/features/orders/orders.types';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { PaymentMethods } from './PaymentMethods';

/**
 * One order that still owes money: what it is, what is left, and the way to
 * pay it. The ways to pay open only when asked for, so a list of five orders
 * is five lines and not five forms.
 */
export function DueOrderCard({ order }: { order: OrderSummary }) {
  const t = useT();
  const [isPaying, setIsPaying] = useState(false);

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
      ) : isPaying ? (
        <PaymentMethods
          purpose="ORDER_ADVANCE"
          orderId={order.id}
          amount={order.dueAmount}
          submitLabel={`${t('I have sent')} ${formatAmount(order.dueAmount)}`}
          onDone={() => setIsPaying(false)}
        />
      ) : (
        <Button label={t('Pay Now')} variant="ink" size="sm" onPress={() => setIsPaying(true)} />
      )}
    </View>
  );
}
