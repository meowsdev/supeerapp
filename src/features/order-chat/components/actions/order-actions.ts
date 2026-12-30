import { Calendar03Icon, Invoice03Icon, RepeatIcon } from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react-native';
import type { ApiOrder } from '@/features/orders/orders.types';
import type { Role } from '@/types/role.types';
import { canAskRevision } from '../../revision';
import { canChangeSchedule, scheduleChangeLabel } from '../../schedule-change';

/** What the + can be asked to do on this order. */
export type OrderActionKey = 'revision' | 'schedule' | 'invoice';

export type OrderAction = {
  key: OrderActionKey;
  label: string;
  icon: IconSvgElement;
  /** Listed but greyed out, with the line below saying why. */
  isEnabled: boolean;
  hint?: string;
};

/**
 * Every action of one order, for the person looking at it — the owner's rule:
 * the message box's + is the one home of them, and the bars above only tell.
 * An action this person cannot do at all is not listed; one they could do
 * later is listed and quiet, with the reason under it.
 */
export function orderActions(order: ApiOrder, role: Role | null): OrderAction[] {
  const actions: OrderAction[] = [];
  const isClient = role === 'CLIENT';

  if (isClient && order.orderStatus === 'COMPLETED') {
    actions.push({
      key: 'revision',
      label: 'Send for revision',
      icon: RepeatIcon,
      isEnabled: canAskRevision(order),
      hint: canAskRevision(order) ? undefined : 'The warranty on this order has run out.',
    });
  }

  if (canChangeSchedule(order)) {
    actions.push({
      key: 'schedule',
      label: scheduleChangeLabel(order),
      icon: Calendar03Icon,
      isEnabled: true,
    });
  }

  actions.push({
    key: 'invoice',
    label: 'Invoice (PDF)',
    icon: Invoice03Icon,
    isEnabled: order.orderStatus === 'COMPLETED',
    hint: order.orderStatus === 'COMPLETED' ? undefined : 'The invoice is ready once the order is complete.',
  });

  return actions;
}
