import { useLocalSearchParams } from 'expo-router';
import { PackageDetailScreen } from '@/features/catalog/components/PackageDetailScreen';

export default function PackageRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PackageDetailScreen id={id} />;
}
