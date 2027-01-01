import { useLocalSearchParams } from 'expo-router';
import { PartnerDetailScreen } from '@/features/partners/components/PartnerDetailScreen';

/** One partner's public page. Open to a guest: the account is asked for at the order. */
export default function PartnerRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PartnerDetailScreen userId={typeof id === 'string' ? id : ''} />;
}
