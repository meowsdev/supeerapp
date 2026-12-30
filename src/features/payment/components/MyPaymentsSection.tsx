import { Invoice01Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, SectionCard } from '@/components/ui';
import { formatAmount, formatDate } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useMyPayments } from '../hooks/useManualPayment';
import type { ManualPaymentStatus, MyManualPayment } from '../payment.types';

const STATUS_LABEL: Record<ManualPaymentStatus, string> = {
  PENDING: 'Being checked',
  APPROVED: 'Accepted',
  REJECTED: 'Not accepted',
};

const STATUS_COLOUR: Record<ManualPaymentStatus, string> = {
  PENDING: 'text-warning',
  APPROVED: 'text-primary',
  REJECTED: 'text-danger',
};

/**
 * Every bKash proof this person has sent and what became of it. It is their
 * own record: the office's answer arrives here, not in a message.
 */
export function MyPaymentsSection() {
  const { data: payments = [] } = useMyPayments();
  if (payments.length === 0) return null;

  return (
    <SectionCard title="Payments I sent" icon={Invoice01Icon} className="gap-0">
      {payments.map((payment, index) => (
        <PaymentRow key={payment.id} payment={payment} isFirst={index === 0} />
      ))}
    </SectionCard>
  );
}

function PaymentRow({ payment, isFirst }: { payment: MyManualPayment; isFirst: boolean }) {
  const t = useT();
  const total = Number(payment.amount) + Number(payment.tipAmount);

  return (
    <View className={`gap-1 py-3 ${isFirst ? '' : 'border-t border-line'}`}>
      <View className="flex-row items-center justify-between gap-2">
        <AppText variant="bodyStrong">{formatAmount(total)}</AppText>
        <AppText variant="label" className={STATUS_COLOUR[payment.status]}>
          {t(STATUS_LABEL[payment.status])}
        </AppText>
      </View>
      <AppText variant="caption">{`TrxID ${payment.transactionId} · ${formatDate(payment.createdAt)}`}</AppText>
      {payment.reviewNote ? (
        <AppText variant="caption" className="text-danger">
          {payment.reviewNote}
        </AppText>
      ) : null}
    </View>
  );
}
