import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { PaymentMethods } from '@/features/payment/components/PaymentMethods';
import { ProofStatusNote } from '@/features/payment/components/ProofStatusNote';
import { useLatestProof } from '@/features/payment/hooks/useManualPayment';
import { isSettled, type ApiOrder } from '@/features/orders/orders.types';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useAcceptNothingDue } from '../../hooks/useAcceptNothingDue';
import { ChatCard } from './ChatCard';
import { PaymentSummaryCard } from './PaymentSummaryCard';
import { TipChips } from './TipChips';

/**
 * The gateway books an order payment as an **advance**, and an advance may never be more than the due
 * (`advance-rules.ts`), so due + tip is refused there and no tip is recorded. The office's bKash takes the
 * bill and the tip as two figures and settles both. Until the backend gives the gateway a completion of its
 * own, a tip is paid one way (owner, 2026-12-31).
 */
const TIP_IS_BKASH_ONLY = 'A tip is sent with bKash Send Money.';

/**
 * "The service is complete" — master-web's `CompletionCard` for the client.
 *
 * - Paid in cash, or already settled: the figures of what was paid.
 * - Waiting for the money: the bill, a tip if they want to give one, and
 *   Accept & Pay, which opens the app's own two ways to pay right here.
 * - **Already sent and waiting for the office**: the bill and "being checked",
 *   and nothing to press. A manual bKash payment only clears the due once the
 *   office confirms it (docs/manual-bkash-payment.md), so between sending and
 *   being confirmed the due is still the full amount -- and this card used to
 *   go on asking for it, which is how somebody paid the same bill twice
 *   (owner, 2026-12-31). The web never had it: its panel stays open after the
 *   proof is sent. Here the panel closed, and the ask came straight back.
 *
 * **The tip stays on screen while they pay** (owner, 2026-12-31). It used to be swapped out for the ways to
 * pay, so the moment Accept & Pay was pressed the tip was gone with no way back to it — the web keeps the
 * row above the payment panel and lets the amount be changed right up to the send.
 */
export function CompletionCard({ order, canPay }: { order: ApiOrder; canPay: boolean }) {
  const t = useT();
  const [preset, setPreset] = useState<number | null>(null);
  const [custom, setCustom] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const settled = isSettled(order);
  const awaitsPayment =
    settled && order.paymentMode === 'ONLINE' && order.confirmationStatus === 'PENDING';
  // Only asked for while this card could ask for money; a settled order has nothing to check.
  const proof = useLatestProof('ORDER_COMPLETION', order.id, awaitsPayment && canPay);
  const accept = useAcceptNothingDue(order.id);

  if (!settled) return null;
  if (!awaitsPayment) return <PaymentSummaryCard order={order} />;

  const tip = custom ? Number(custom) : (preset ?? 0);
  const due = Number(order.dueAmount ?? 0);
  const payable = due + tip;
  /*
   * The bill is already settled and no tip was added, so there is nothing to send: a bKash send money is at
   * least ৳1. The button closes the order instead of opening a form that could never be finished — the web's
   * own "Accept — already paid". It used to be disabled here, which left the order unfinishable.
   */
  const nothingToPay = payable <= 0;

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

      {/*
        * Sent and waiting for the office: the state of it, and nothing to press. Asking again here is what
        * made the same bill payable twice, and it survived leaving the chat and coming back, because the
        * answer lives in the payment, not in this screen's own state.
        */}
      {canPay && proof?.status === 'PENDING' ? <ProofStatusNote proof={proof} /> : null}

      {canPay && proof?.status !== 'PENDING' ? (
        <View className="gap-3 pt-1">
          {/* A refused payment says why, right above the form that sends the next one. */}
          {!isPaying && proof ? <ProofStatusNote proof={proof} /> : null}

          {/* Above the ways to pay, and still editable: changing it changes what is about to be sent. */}
          <TipChips preset={preset} custom={custom} onPreset={setPreset} onCustom={setCustom} />

          {isPaying ? (
            <>
              <PaymentMethods
                purpose="ORDER_COMPLETION"
                orderId={order.id}
                amount={due}
                tipAmount={tip}
                gatewayOffReason={tip > 0 ? TIP_IS_BKASH_ONLY : null}
                submitLabel={`${t('I have sent')} ${formatAmount(payable)}`}
              />
              <Button
                label={t('Back')}
                variant="outline"
                size="sm"
                onPress={() => setIsPaying(false)}
              />
            </>
          ) : (
            <Button
              label={
                nothingToPay
                  ? t('Accept — already paid')
                  : `${t('Accept & Pay')} ${formatAmount(payable)}`
              }
              variant="ink"
              size="sm"
              loading={accept.isPending}
              disabled={accept.isPending}
              onPress={() => (nothingToPay ? accept.mutate() : setIsPaying(true))}
            />
          )}
        </View>
      ) : null}
    </ChatCard>
  );
}
