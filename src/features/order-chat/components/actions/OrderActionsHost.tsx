import { useState } from 'react';
import type { ApiOrder } from '@/features/orders/orders.types';
import type { Role } from '@/types/role.types';
import { OrderActionsSheet } from './OrderActionsSheet';
import { RevisionRequestSheet } from './RevisionRequestSheet';
import { ScheduleChangeSheet } from './ScheduleChangeSheet';
import { orderActions, type OrderActionKey } from './order-actions';

/**
 * Everything behind the message box's + : the list of this order's actions,
 * and the sheet the picked one opens. One place, so the chat screen only has
 * to say when the + was pressed.
 */
export function OrderActionsHost({
  order,
  role,
  open,
  onClose,
}: {
  order: ApiOrder;
  role: Role | null;
  open: boolean;
  onClose: () => void;
}) {
  const [action, setAction] = useState<OrderActionKey | null>(null);

  return (
    <>
      <OrderActionsSheet
        open={open}
        actions={orderActions(order, role)}
        onClose={onClose}
        onPick={(picked) => {
          onClose();
          setAction(picked.key);
        }}
      />

      <RevisionRequestSheet
        order={order}
        open={action === 'revision'}
        onClose={() => setAction(null)}
      />

      <ScheduleChangeSheet
        order={order}
        open={action === 'schedule'}
        onClose={() => setAction(null)}
      />
    </>
  );
}
