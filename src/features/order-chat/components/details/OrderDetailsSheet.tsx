import { View } from 'react-native';
import { AppText, SheetShell } from '@/components/ui';
import { OrderStatusPill } from '@/features/orders/components/OrderStatusPill';
import { toOrderSummary, type ApiOrder } from '@/features/orders/orders.types';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { OrderFactSections } from './OrderFactSections';
import { OrderPeopleSections } from './OrderPeopleSections';
import { serviceName } from './order-details';

/**
 * Everything about one order, the way master-web's right-hand "Order details"
 * panel shows it: who made it, the three people on it, what was ordered,
 * where and when, the money, the timeline and the reviews. On a phone the
 * panel is a sheet, opened by the order number in the chat.
 *
 * The office's own parts of the web panel (the counselor, who took the money,
 * the partner's cash) are left out: they are staff information and the app
 * has no office roles.
 */
export function OrderDetailsSheet({
  order,
  open,
  onClose,
}: {
  order: ApiOrder;
  open: boolean;
  onClose: () => void;
}) {
  const t = useT();
  const role = useAuthStore((state) => state.activeRole);

  return (
    <SheetShell open={open} onClose={onClose}>
      <View className="flex-row items-start justify-between gap-3 pb-4">
        <View className="min-w-0 flex-1">
          <AppText variant="title">{`#${order.referenceCode}`}</AppText>
          <AppText variant="body" numberOfLines={1} className="text-muted">
            {serviceName(order) || t('Service')}
          </AppText>
        </View>
        <OrderStatusPill mark={toOrderSummary(order, role).mark} />
      </View>

      <View className="gap-3 pb-2">
        <OrderPeopleSections order={order} />
        <OrderFactSections order={order} />
      </View>
    </SheetShell>
  );
}
