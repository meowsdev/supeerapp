import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { PayDueSheet } from './PayDueSheet';

/**
 * What the worker owes the platform — the commission on their cash jobs. It
 * blocks taking a new order, so it is the first thing on the Wallet tab, and
 * nothing is shown at all when there is nothing to pay.
 */
export function DueBanner({ dueAmount }: { dueAmount: number }) {
  const t = useT();
  const [paying, setPaying] = useState(false);
  if (dueAmount <= 0) return null;

  return (
    <View className="gap-2 rounded-2xl bg-white p-4 hairline border-danger">
      <AppText variant="caption" className="text-muted">
        {t('Your due')}
      </AppText>
      <AppText variant="title" className="text-danger">
        {formatAmount(dueAmount)}
      </AppText>
      <AppText variant="caption" className="text-muted">
        {t('Platform commission on your cash jobs. A due stops you taking a new order.')}
      </AppText>

      <Button label={t('Pay the due')} variant="warm" onPress={() => setPaying(true)} />

      <PayDueSheet open={paying} dueAmount={dueAmount} onClose={() => setPaying(false)} />
    </View>
  );
}
