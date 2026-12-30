import { Header, Screen } from '@/components/layout';
import { EmptyState } from '@/components/ui';

/** The store is not built yet; the tab is there so people know it is coming. */
export function MarketplaceSoonScreen() {
  return (
    <Screen padded={false} edges={['top']}>
      <Header title="Shop" />
      <EmptyState title="Coming soon" hint="Buying parts and products from the app." />
    </Screen>
  );
}
