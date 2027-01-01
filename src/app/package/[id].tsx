import { useLocalSearchParams } from 'expo-router';
import { PackageDetailScreen } from '@/features/catalog/components/PackageDetailScreen';

/** `partnerId` is set when the package was opened from a partner's page: the order goes to them. */
export default function PackageRoute() {
  const { id, partnerId } = useLocalSearchParams<{ id: string; partnerId?: string }>();
  return (
    <PackageDetailScreen
      id={id}
      partnerUserId={typeof partnerId === 'string' ? partnerId : undefined}
    />
  );
}
