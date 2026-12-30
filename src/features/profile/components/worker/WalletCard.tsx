import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Badge, Button } from '@/components/ui';
import { PayDueSheet } from '@/features/earnings/components/PayDueSheet';
import { useWallet } from '@/features/earnings/hooks/useWallet';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';

/**
 * What stands between this worker and the platform, where the web keeps it on
 * their profile header: a due they owe (and nothing new reaches them until it
 * is paid), or the balance the platform owes them.
 */
export function WalletCard() {
  const t = useT();
  const { dueAmount, walletBalance, isCompanyEmployee, isLoaded } = useWallet();
  const [payOpen, setPayOpen] = useState(false);

  if (!isLoaded) return null;

  const owes = dueAmount > 0;

  return (
    <View className="flex-row items-center gap-3 rounded-2xl bg-white p-4">
      <View className="min-w-0 flex-1 gap-0.5">
        <View className="flex-row items-center gap-2">
          <AppText variant="label">{t(owes ? 'Due' : 'Balance')}</AppText>
          {isCompanyEmployee ? <Badge label={t('Permanent')} /> : null}
        </View>

        <AppText variant="heading" className={owes ? 'text-danger' : 'text-primary'}>
          {formatAmount(owes ? dueAmount : walletBalance)}
        </AppText>

        <AppText variant="caption">
          {t(
            owes
              ? 'Commission on your cash jobs. New orders wait until it is paid.'
              : 'What the platform owes you for the work you have finished.'
          )}
        </AppText>
      </View>

      {owes ? (
        <Button
          label={t('Pay Now')}
          variant="ink"
          size="sm"
          fullWidth={false}
          onPress={() => setPayOpen(true)}
        />
      ) : null}

      <PayDueSheet open={payOpen} dueAmount={dueAmount} onClose={() => setPayOpen(false)} />
    </View>
  );
}
