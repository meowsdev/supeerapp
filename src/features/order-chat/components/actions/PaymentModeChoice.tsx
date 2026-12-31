import { View } from 'react-native';
import { AppText, Chip } from '@/components/ui';
import { useT } from '@/lib/i18n';

export type CompletionPaymentMode = 'CASH' | 'ONLINE';

/**
 * How the client is paying for the finished job. Cash goes to the office to
 * check before it counts; online waits for the money to arrive. The same
 * choice is made on Work Complete and on Revision Done, so it lives here.
 */
export function PaymentModeChoice({
  value,
  onChange,
}: {
  value: CompletionPaymentMode;
  onChange: (mode: CompletionPaymentMode) => void;
}) {
  const t = useT();

  return (
    <View className="gap-2">
      <AppText variant="label">{t('How is the client paying?')}</AppText>
      <View className="flex-row gap-2">
        <Chip label={t('Cash')} selected={value === 'CASH'} onPress={() => onChange('CASH')} />
        <Chip
          label={t('Online')}
          selected={value === 'ONLINE'}
          onPress={() => onChange('ONLINE')}
        />
      </View>
    </View>
  );
}
