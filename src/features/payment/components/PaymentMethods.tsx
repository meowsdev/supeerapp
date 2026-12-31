import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { CreditCardIcon, SmartPhone01Icon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { toApiFailure } from '@/lib/api-error';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useIsProofPending } from '../hooks/useManualPayment';
import { useIsGatewayOn, useOnlinePayment } from '../hooks/useOnlinePayment';
import type { ManualPaymentPurpose } from '../payment.types';
import { BkashManualPay } from './BkashManualPay';
import { OnlineOutcomeNote } from './OnlineOutcomeNote';

type PayMethod = 'ONLINE' | 'MANUAL';

type Props = {
  purpose: ManualPaymentPurpose;
  orderId?: string;
  amount: number;
  tipAmount?: number;
  submitLabel?: string;
  onDone?: () => void;
  /**
   * Why the gateway cannot take this particular payment, in the payer's words. Given, SSLCommerz is not
   * offered and the sentence is shown instead — better than a choice the server is going to refuse.
   */
  gatewayOffReason?: string | null;
};

const METHODS = [
  {
    id: 'ONLINE' as const,
    label: 'SSLCommerz',
    icon: CreditCardIcon,
    note: 'Card, bKash, Nagad or bank. Counted at once.',
  },
  {
    id: 'MANUAL' as const,
    label: 'bKash Send Money',
    icon: SmartPhone01Icon,
    note: 'Send money, then give the TrxID and a screenshot. The office checks it.',
  },
];

/**
 * How the client pays (docs/online-payment.md): the two ways one under the
 * other, each with its own note, and one Proceed under them. SSLCommerz opens
 * the gateway's own page in a browser; bKash Send Money opens the form.
 *
 * Only one way is offered when the other cannot be used — the gateway's
 * credentials are not set, the money is a partner's due, or a bKash proof is
 * already waiting for the office. The payer then sees the bKash form alone,
 * exactly as on the web.
 */
export function PaymentMethods({
  purpose,
  orderId,
  amount,
  tipAmount = 0,
  submitLabel,
  onDone,
  gatewayOffReason,
}: Props) {
  const t = useT();
  const total = amount + tipAmount;
  // A backend that cannot answer leaves this undefined: the bKash form alone, never a broken screen.
  const { data: isGatewayOn } = useIsGatewayOn();
  const isProofWaiting = useIsProofPending(purpose, orderId);
  const online = useOnlinePayment(orderId, onDone);

  const [method, setMethod] = useState<PayMethod>('ONLINE');
  const [isManualOpen, setIsManualOpen] = useState(false);

  const manualCard = (
    <BkashManualPay
      purpose={purpose}
      orderId={orderId}
      amount={amount}
      tipAmount={tipAmount}
      submitLabel={submitLabel}
      onDone={onDone}
    />
  );

  const canPayOnline = Boolean(
    isGatewayOn && orderId && purpose !== 'PARTNER_DUE' && total >= 1 && !gatewayOffReason
  );

  // Nothing to choose: the bKash form on its own, as it has always been.
  if (!canPayOnline || isProofWaiting) {
    if (!gatewayOffReason || isProofWaiting) return manualCard;
    return (
      <View className="gap-2.5">
        <AppText variant="caption" className="text-muted">
          {t(gatewayOffReason)}
        </AppText>
        {manualCard}
      </View>
    );
  }

  if (isManualOpen) {
    return (
      <View className="gap-2.5">
        <Button
          label={t('Choose another way to pay')}
          variant="outline"
          size="sm"
          onPress={() => setIsManualOpen(false)}
        />
        {manualCard}
      </View>
    );
  }

  return (
    <View className="gap-3.5 rounded-2xl bg-white p-4">
      <AppText variant="bodyStrong">
        {`${t('How would you like to pay')} ${formatAmount(total)}?`}
      </AppText>

      <View className="overflow-hidden rounded-xl border border-line">
        {METHODS.map((entry, index) => (
          <Pressable
            key={entry.id}
            onPress={() => setMethod(entry.id)}
            className={`flex-row items-start gap-3 p-3.5 ${index > 0 ? 'border-t border-line' : ''} ${
              entry.id === method ? 'bg-surface' : 'bg-white'
            }`}
          >
            <View
              className={`mt-0.5 size-[18px] items-center justify-center rounded-full border ${
                entry.id === method ? 'border-primary' : 'border-chip'
              }`}
            >
              {entry.id === method ? <View className="size-2.5 rounded-full bg-primary" /> : null}
            </View>

            <View className="min-w-0 flex-1 gap-1">
              <View className="flex-row items-center gap-2">
                <HugeiconsIcon
                  icon={entry.icon}
                  size={18}
                  color={entry.id === 'MANUAL' ? colors.bkash : colors.ink}
                  strokeWidth={1.8}
                />
                <AppText variant="bodyStrong">{t(entry.label)}</AppText>
              </View>
              <AppText variant="caption">{t(entry.note)}</AppText>
            </View>
          </Pressable>
        ))}
      </View>

      {online.outcome ? <OnlineOutcomeNote outcome={online.outcome} /> : null}

      {online.pay.error ? (
        <AppText variant="caption" className="text-danger">
          {toApiFailure(online.pay.error).message}
        </AppText>
      ) : null}

      <Button
        label={online.pay.isPending ? t('Opening the payment page...') : t('Proceed')}
        variant="ink"
        loading={online.pay.isPending}
        onPress={() => (method === 'ONLINE' ? online.pay.mutate(total) : setIsManualOpen(true))}
      />
    </View>
  );
}
