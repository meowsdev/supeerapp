import { useLocalSearchParams } from 'expo-router';
import { CustomOrderScreen } from '@/features/order-placement/components/custom/CustomOrderScreen';

/** The custom request form. Open to a guest: the number is asked at the end. */
export default function NewOrderRoute() {
  const { serviceId } = useLocalSearchParams<{ serviceId?: string }>();
  return <CustomOrderScreen openedFor={typeof serviceId === 'string' ? serviceId : undefined} />;
}
