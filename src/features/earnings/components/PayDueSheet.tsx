import { View } from 'react-native';
import { AppText, SheetShell } from '@/components/ui';
import { BkashManualPay } from '@/features/payment/components/BkashManualPay';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';

/**
 * The worker pays what they owe the platform: the commission on their cash
 * jobs (owner, 2026-12-11). It is a bKash send money by hand, the same as
 * every other online payment here — the due drops once the office confirms
 * the money arrived, not when this sheet closes.
 */
export function PayDueSheet({
  open,
  dueAmount,
  onClose,
}: {
  open: boolean;
  dueAmount: number;
  onClose: () => void;
}) {
  const t = useT();

  return (
    <SheetShell open={open} onClose={onClose}>
      <View className="gap-1 pb-4">
        <AppText variant="heading">{t('Pay your due')}</AppText>
        <AppText variant="caption">{t('Platform commission on your cash jobs.')}</AppText>
        <AppText variant="title" className="mt-2 text-danger">
          {formatAmount(dueAmount)}
        </AppText>
      </View>

      <BkashManualPay
        purpose="PARTNER_DUE"
        amount={dueAmount}
        submitLabel={`${t('I have sent')} ${formatAmount(dueAmount)}`}
        onDone={onClose}
      />
    </SheetShell>
  );
}
