import { useState } from 'react';
import { useOrderReceipt } from '@/features/invoice/hooks/useOrderReceipt';
import type { ApiOrder } from '@/features/orders/orders.types';
import type { Role } from '@/types/role.types';
import { FollowUpSheet } from './FollowUpSheet';
import { OrderActionsSheet } from './OrderActionsSheet';
import { RevisionRequestSheet } from './RevisionRequestSheet';
import { ScheduleChangeSheet } from './ScheduleChangeSheet';
import { WorkerSheets, useMarkArrived } from './WorkerSheets';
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
  const markArrived = useMarkArrived(order.id);
  const receipt = useOrderReceipt(order.id);

  return (
    <>
      <OrderActionsSheet
        open={open}
        actions={orderActions(order, role)}
        onClose={onClose}
        onPick={(picked) => {
          onClose();
          // Two actions have nothing to fill in: they just go.
          if (picked.key === 'arrived') markArrived.mutate();
          else if (picked.key === 'invoice') void receipt.share();
          else setAction(picked.key);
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

      <FollowUpSheet
        order={order}
        open={action === 'followUp'}
        onClose={() => setAction(null)}
      />

      <WorkerSheets order={order} action={action} onClose={() => setAction(null)} />
    </>
  );
}
