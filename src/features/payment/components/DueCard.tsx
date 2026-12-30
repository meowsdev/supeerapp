import { router } from 'expo-router';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useClientDue } from '../hooks/useClientDue';

/**
 * The client's own due, where the web keeps it: beside their profile, as
 * ৳X Due with a Pay Now next to it. Nothing shows while nothing is owed.
 */
export function DueCard() {
  const t = useT();
  const { total, orders, isLoaded } = useClientDue();

  if (!isLoaded || total <= 0) return null;

  return (
    <View className="flex-row items-center gap-3 rounded-2xl bg-white p-4">
      <View className="min-w-0 flex-1">
        <AppText variant="label">{t('Due')}</AppText>
        <AppText variant="heading" className="text-danger">
          {formatAmount(total)}
        </AppText>
        <AppText variant="caption">
          {`${orders.length} ${t(orders.length === 1 ? 'order still owes money' : 'orders still owe money')}`}
        </AppText>
      </View>

      <Button
        label={t('Pay Now')}
        variant="ink"
        size="sm"
        fullWidth={false}
        onPress={() => router.push('/due')}
      />
    </View>
  );
}
