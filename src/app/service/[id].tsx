import { useLocalSearchParams } from 'expo-router';
import { ServiceDetailScreen } from '@/features/catalog/components/ServiceDetailScreen';

export default function ServiceDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ServiceDetailScreen id={id} />;
}
