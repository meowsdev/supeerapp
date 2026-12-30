import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { OrderMark } from '../orders.types';

/** The dot's colour, the pill's fill and what it says, for each state. */
const LOOK: Record<OrderMark, { label: string; dot: string; fill: string; text: string }> = {
  ACTIVE: { label: 'Active', dot: 'bg-primary', fill: 'bg-primary/10', text: 'text-primary' },
  LATE: { label: 'Late', dot: 'bg-danger', fill: 'bg-danger-soft', text: 'text-danger' },
  CANCEL: { label: 'Cancel', dot: 'bg-danger', fill: 'bg-danger-soft', text: 'text-danger' },
  PENDING: { label: 'Pending', dot: 'bg-warning', fill: 'bg-warning-soft', text: 'text-warning' },
  REVISION: { label: 'Revision', dot: 'bg-warning', fill: 'bg-warning-soft', text: 'text-warning' },
  COMPLETED: { label: 'Completed', dot: 'bg-muted', fill: 'bg-surface', text: 'text-muted' },
};

/** The state of one order, at the end of its first line. */
export function OrderStatusPill({ mark }: { mark: OrderMark }) {
  const t = useT();
  const look = LOOK[mark];

  return (
    <View className={`h-6 flex-row items-center gap-1.5 rounded-full px-2.5 ${look.fill}`}>
      <View className={`size-1.5 rounded-full ${look.dot}`} />
      <AppText variant="caption" className={look.text}>
        {t(look.label)}
      </AppText>
    </View>
  );
}
