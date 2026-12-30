import { HugeiconsIcon } from '@hugeicons/react-native';
import { Alert02Icon, Clock01Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { MyManualPayment } from '../payment.types';

/**
 * Where the last proof stands. Waiting: the payer is told the office is
 * checking it and is asked for nothing more. Refused: the reason, so the
 * next one can be right.
 */
export function ProofStatusNote({ proof }: { proof: MyManualPayment }) {
  const t = useT();

  if (proof.status === 'PENDING') {
    return (
      <View className="gap-1.5 rounded-xl bg-warning-soft p-3">
        <View className="flex-row items-center gap-2">
          <HugeiconsIcon icon={Clock01Icon} size={18} color={colors.warning} strokeWidth={1.8} />
          <AppText variant="bodyStrong" className="text-warning">
            {t('Checking the payment')}
          </AppText>
        </View>
        <AppText variant="caption">
          {`${formatAmount(Number(proof.amount) + Number(proof.tipAmount))} · TrxID ${proof.transactionId}`}
        </AppText>
        <AppText variant="caption">
          {t('It is paid once the office checks the bKash account and confirms it.')}
        </AppText>
      </View>
    );
  }

  if (proof.status === 'REJECTED') {
    return (
      <View className="flex-row items-start gap-2 rounded-xl bg-danger-soft p-3">
        <HugeiconsIcon icon={Alert02Icon} size={16} color={colors.danger} strokeWidth={1.8} />
        <AppText variant="caption" className="flex-1 text-danger">
          {`${t('The last payment was not accepted')}${proof.reviewNote ? `: ${proof.reviewNote}` : '.'} ${t('Try again.')}`}
        </AppText>
      </View>
    );
  }

  return null;
}
