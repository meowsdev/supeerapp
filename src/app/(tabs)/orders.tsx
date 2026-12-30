import { TabScreen } from '@/components/layout';
import { OrdersScreen } from '@/features/orders/components/OrdersScreen';

export default function OrdersTab() {
  return (
    <TabScreen>
      <OrdersScreen />
    </TabScreen>
  );
}
