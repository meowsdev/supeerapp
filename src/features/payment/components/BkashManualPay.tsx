import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { toApiFailure } from '@/lib/api-error';
import { useT } from '@/lib/i18n';
import { latestProof, useMyPayments, useSubmitProof } from '../hooks/useManualPayment';
import type { ManualPaymentPurpose } from '../payment.types';
import { BkashNumberCard } from './BkashNumberCard';
import { ProofForm, isProofReady, type ProofFields } from './ProofForm';
import { ProofStatusNote } from './ProofStatusNote';

type Props = {
  purpose: ManualPaymentPurpose;
  /** The order the money is for; left out for a partner's due. */
  orderId?: string;
  amount: number;
  tipAmount?: number;
  /** Shown on the button, e.g. "Pay ৳4,500". Defaults to the total. */
  submitLabel?: string;
  onDone?: () => void;
};

const EMPTY: ProofFields = { senderNumber: '', transactionId: '', screenshotUrl: '' };

/**
 * bKash Personal "send money", by hand (docs/manual-bkash-payment.md): the
 * company's number is shown, the payer sends the money there, then gives the
 * number they sent from, the TrxID and the screenshot. **Nothing is paid
 * yet** — the office checks the bKash account and approves it, and only then
 * does the due drop. Cash keeps its own path and never comes here.
 */
export function BkashManualPay({
  purpose,
  orderId,
  amount,
  tipAmount = 0,
  submitLabel,
  onDone,
}: Props) {
  const t = useT();
  const [fields, setFields] = useState<ProofFields>(EMPTY);
  const { data: myPayments } = useMyPayments(orderId);
  const latest = latestProof(myPayments, purpose, orderId);

  const submit = useSubmitProof(orderId, () => {
    setFields(EMPTY);
    onDone?.();
  });

  // Already sent and waiting: nothing to fill in, only the word that it is being checked.
  if (latest?.status === 'PENDING') {
    return (
      <View className="rounded-2xl bg-white p-4">
        <ProofStatusNote proof={latest} />
      </View>
    );
  }

  return (
    <View className="gap-3.5 rounded-2xl bg-white p-4">
      <BkashNumberCard amount={amount} tipAmount={tipAmount} />

      {latest ? <ProofStatusNote proof={latest} /> : null}

      <ProofForm value={fields} onChange={setFields} />

      {submit.error ? (
        <AppText variant="caption" className="text-danger">
          {toApiFailure(submit.error).message}
        </AppText>
      ) : null}

      <Button
        label={submitLabel ?? `${t('I have sent')} ${formatAmount(amount + tipAmount)}`}
        variant="ink"
        disabled={!isProofReady(fields)}
        loading={submit.isPending}
        onPress={() =>
          submit.mutate({
            purpose,
            ...(orderId ? { orderId } : {}),
            amount,
            ...(tipAmount > 0 ? { tipAmount } : {}),
            senderNumber: fields.senderNumber,
            transactionId: fields.transactionId.trim(),
            screenshotUrl: fields.screenshotUrl,
          })
        }
      />

      {!isProofReady(fields) && !submit.isPending ? (
        <AppText variant="caption" className="text-center">
          {t('The number, the transaction ID and the screenshot — all three are needed.')}
        </AppText>
      ) : null}
    </View>
  );
}
