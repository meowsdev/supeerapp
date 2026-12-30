import { useLocalSearchParams } from 'expo-router';
import { ConfirmOrderScreen } from '@/features/order-placement/components/ConfirmOrderScreen';

export default function ConfirmOrderRoute() {
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();
  return <ConfirmOrderScreen serviceId={serviceId} />;
}
