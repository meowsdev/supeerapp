import { useLocalSearchParams } from 'expo-router';
import { SitePageScreen } from '@/features/site-pages/components/SitePageScreen';
import type { SitePageKey } from '@/features/site-pages/site-pages';

export default function SitePageRoute() {
  const { key } = useLocalSearchParams<{ key: string }>();
  return <SitePageScreen pageKey={key as SitePageKey} />;
}
