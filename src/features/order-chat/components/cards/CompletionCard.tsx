import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { PaymentMethods } from '@/features/payment/components/PaymentMethods';
import { isSettled, type ApiOrder } from '@/features/orders/orders.types';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { ChatCard } from './ChatCard';
import { PaymentSummaryCard } from './PaymentSummaryCard';
import { TipChips } from './TipChips';

/**
 * "The service is complete" — master-web's `CompletionCard` for the client.
 *
 * - Paid in cash, or already settled: the figures of what was paid.
 * - Waiting for the money: the bill, a tip if they want to give one, and
 *   Accept & Pay, which opens the app's own two ways to pay right here.
 */
export function CompletionCard({ order, canPay }: { order: ApiOrder; canPay: boolean }) {
  const t = useT();
  const [preset, setPreset] = useState<number | null>(null);
  const [custom, setCustom] = useState('');
  const [isPaying, setIsPaying] = useState(false);

  if (!isSettled(order)) return null;

  const awaitsPayment = order.paymentMode === 'ONLINE' && order.confirmationStatus === 'PENDING';
  if (!awaitsPayment) return <PaymentSummaryCard order={order} />;

  const tip = custom ? Number(custom) : (preset ?? 0);
  const due = Number(order.dueAmount ?? 0);
  const payable = due + tip;

  return (
    <ChatCard title="The service is complete!" state="Waiting for the payment" live>
      <View className="flex-row justify-between gap-3">
        <AppText variant="body" className="text-muted">
          {t('Bill: service and parts')}
        </AppText>
        <AppText variant="body">{formatAmount(Number(order.totalPrice ?? 0))}</AppText>
      </View>

      <View className="flex-row justify-between gap-3">
        <AppText variant="bodyStrong">{t('Due')}</AppText>
        <AppText variant="bodyStrong" className="text-primary">
          {formatAmount(due)}
        </AppText>
      </View>

      {canPay ? (
        isPaying ? (
          <PaymentMethods
            purpose="ORDER_COMPLETION"
            orderId={order.id}
            amount={due}
            tipAmount={tip}
            submitLabel={`${t('I have sent')} ${formatAmount(payable)}`}
            onDone={() => setIsPaying(false)}
          />
        ) : (
          <View className="gap-3 pt-1">
            <TipChips preset={preset} custom={custom} onPreset={setPreset} onCustom={setCustom} />
            <Button
              label={`${t('Accept & Pay')} ${formatAmount(payable)}`}
              variant="ink"
              size="sm"
              disabled={payable <= 0}
              onPress={() => setIsPaying(true)}
            />
          </View>
        )
      ) : null}
    </ChatCard>
  );
}
