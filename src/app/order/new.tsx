import { useLocalSearchParams } from 'expo-router';
import { CustomOrderScreen } from '@/features/order-placement/components/custom/CustomOrderScreen';

/**
 * The custom request form. Open to a guest: the number is asked at the end.
 *
 * `partnerId` is a partner the client picked on their page: the request goes to them alone.
 */
export default function NewOrderRoute() {
  const { serviceId, partnerId } = useLocalSearchParams<{
    serviceId?: string;
    partnerId?: string;
  }>();
  return (
    <CustomOrderScreen
      openedFor={typeof serviceId === 'string' ? serviceId : undefined}
      withPartner={typeof partnerId === 'string' ? partnerId : undefined}
    />
  );
}
