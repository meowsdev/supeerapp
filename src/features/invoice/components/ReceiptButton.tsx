import { Download04Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { Button } from '@/components/ui';
import { useOrderReceipt } from '../hooks/useOrderReceipt';

/**
 * "Receipt" under a finished order: it builds the order's invoice as a PDF and opens the phone's
 * share sheet, so it can be saved, sent or printed. The same paper master-web prints.
 */
export function ReceiptButton({ orderId }: { orderId: string }) {
  const { share, isBusy } = useOrderReceipt(orderId);

  return (
    <View className="flex-row px-3 pb-3">
      <Button
        label="Receipt"
        variant="outline"
        size="xs"
        icon={Download04Icon}
        loading={isBusy}
        onPress={share}
        fullWidth={false}
      />
    </View>
  );
}
