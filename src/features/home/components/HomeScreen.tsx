import { Redirect } from 'expo-router';
import { ServicesScreen } from '@/features/catalog/components/ServicesScreen';
import { RoleView } from '@/features/navigation/RoleView';

/**
 * The first tab. A guest and a Client get the catalog they came to buy from.
 * A Partner or a Specialist has nothing to buy here, so the tab is not in
 * their bar at all (tabs.ts) and the route sends them to their work instead —
 * which is where their day starts (owner, 2026-12-30).
 */
export function HomeScreen() {
  const toWork = <Redirect href="/(tabs)/orders" />;

  return <RoleView partner={toWork} specialist={toWork} fallback={<ServicesScreen />} />;
}
